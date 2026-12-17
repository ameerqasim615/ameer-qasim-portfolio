import { Hono } from 'hono';
import { cors } from 'hono/cors';

/**
 * Ameer Qasim Huge Portfolio API (ameer-qasim-api).
 *
 * ADMIN-ONLY auth: there is no register endpoint and no users table.
 * The single admin row lives in aqpf_admin and is seeded by
 * scripts/seed-admin.mjs from env vars (plaintext never stored in files).
 * Passwords: PBKDF2-SHA256 (100k iterations, per-admin salt, WebCrypto),
 * hash + salt stored in separate columns. Sessions: HMAC-SHA256 JWT.
 * JWT_SECRET is a Worker secret and is fail-closed: if it is missing,
 * auth operations throw instead of falling back to any literal.
 */

type Env = { DB: D1Database; JWT_SECRET?: string };
type Admin = { id: number; username: string };
type Vars = { admin?: Admin };

const app = new Hono<{ Bindings: Env; Variables: Vars }>();

app.use('*', cors({
  origin: (o) => o ?? '*',
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Cache-Control', 'no-store');
});

/* ---------------- crypto (WebCrypto only) ---------------- */
const enc = new TextEncoder();
const b64 = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
const b64url = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (s: string) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));

const PBKDF2_ITERATIONS = 100_000;

async function derive(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key, 256,
  );
  return new Uint8Array(bits);
}

async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt);
  return { hash: b64(bits), salt: b64(salt) };
}

async function verifyPassword(password: string, storedHash: string, storedSalt: string): Promise<boolean> {
  let expected: Uint8Array;
  let salt: Uint8Array;
  try {
    expected = unb64(storedHash);
    salt = unb64(storedSalt);
  } catch {
    return false;
  }
  const actual = await derive(password, salt);
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ actual[i];
  return diff === 0;
}

async function signToken(admin: Admin, secret: string): Promise<string> {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({
    sub: admin.id,
    username: admin.username,
    role: 'admin',
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600,
  }));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${header}.${payload}`));
  return `${header}.${payload}.${b64(sig).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

async function verifyToken(token: string, secret: string): Promise<Admin | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  let ok = false;
  try {
    ok = await crypto.subtle.verify(
      'HMAC', key,
      unb64(parts[2].replace(/-/g, '+').replace(/_/g, '/')) as BufferSource,
      enc.encode(`${parts[0]}.${parts[1]}`),
    );
  } catch {
    return null;
  }
  if (!ok) return null;
  try {
    const payload = JSON.parse(unb64url(parts[1]));
    if (!payload.sub || payload.role !== 'admin' || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return { id: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}

/* ---------------- helpers / middleware ---------------- */
// Fail-closed: no fallback literal for the JWT secret, ever.
const secret = (c: any): string => {
  if (!c.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return c.env.JWT_SECRET;
};

async function optionalAuth(c: any, next: any) {
  const header = c.req.header('Authorization') || '';
  if (header.startsWith('Bearer ')) {
    const admin = await verifyToken(header.slice(7), secret(c));
    if (admin) {
      const row: any = await c.env.DB.prepare('SELECT id, username FROM aqpf_admin WHERE id = ?')
        .bind(admin.id).first();
      if (row) c.set('admin', { id: row.id, username: row.username });
    }
  }
  await next();
}
app.use('/api/*', optionalAuth);

const requireAdmin = async (c: any, next: any) => {
  if (!c.get('admin')) return c.json({ error: 'Admin login required.' }, 401);
  await next();
};

// Per-isolate in-memory rate limiting for login + contact.
const hits = new Map<string, number[]>();
const rateLimit = (bucket: string, max: number) => async (c: any, next: any) => {
  const ip = c.req.header('CF-Connecting-IP') || 'local';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < 60_000);
  if (arr.length >= max) return c.json({ error: 'Too many attempts. Try again in a minute.' }, 429);
  arr.push(now);
  hits.set(key, arr);
  await next();
};

const emailOk = (e: unknown) =>
  typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()) && e.trim().length <= 160;
const str = (v: unknown, min: number, max: number) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
// URLs may be absolute http(s) or site-relative paths (e.g. /projects/01.jpg).
const urlOk = (v: unknown) =>
  v === null || v === undefined || v === '' ||
  (typeof v === 'string' && v.length <= 600 && (/^https?:\/\/\S+$/.test(v.trim()) || /^\/\S*$/.test(v.trim())));
const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'item';
const boolInt = (v: any) => (v === true || v === 1 || v === '1' ? 1 : 0);

async function body(c: any): Promise<any> {
  try {
    const b = await c.req.json();
    return b && typeof b === 'object' ? b : {};
  } catch {
    return {};
  }
}

async function log(db: D1Database, action: string) {
  try {
    await db.prepare('INSERT INTO aqpf_activity (action) VALUES (?)').bind(action).run();
  } catch { /* activity logging is non-fatal */ }
}

function parseJson(v: any, fallback: any) {
  if (Array.isArray(v) || (v && typeof v === 'object')) return v;
  try {
    const parsed = JSON.parse(v ?? '');
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

const shapeProfile = (row: any) => row && ({
  ...row,
  roles: parseJson(row.roles, []),
  stats: parseJson(row.stats, []),
});
const shapeProject = (row: any) => row && ({
  ...row,
  features: parseJson(row.features, []),
  tech: parseJson(row.tech, []),
});
const shapeExperience = (row: any) => row && ({
  ...row,
  bullets: parseJson(row.bullets, []),
});

/* ---------------- public API ---------------- */
app.get('/api/health', (c) => c.json({ ok: true, service: 'ameer-qasim-api' }));
app.get('/', (c) => c.json({ ok: true, service: 'ameer-qasim-api', docs: 'See README.md' }));

app.get('/api/site', async (c) => {
  const db = c.env.DB;
  const [profile, skills, projects, services, experience, education, testimonials, settingsRows] =
    await Promise.all([
      db.prepare('SELECT * FROM aqpf_profile WHERE id = 1').first(),
      db.prepare('SELECT * FROM aqpf_skills ORDER BY sort_order, id').all(),
      db.prepare('SELECT * FROM aqpf_projects ORDER BY sort_order, id').all(),
      db.prepare('SELECT * FROM aqpf_services ORDER BY sort_order, id').all(),
      db.prepare('SELECT * FROM aqpf_experience ORDER BY sort_order, id').all(),
      db.prepare('SELECT * FROM aqpf_education ORDER BY sort_order, id').all(),
      db.prepare('SELECT * FROM aqpf_testimonials ORDER BY sort_order, id').all(),
      db.prepare('SELECT key, value FROM aqpf_settings').all(),
    ]);
  const settings: Record<string, string> = {};
  for (const r of settingsRows.results as any[]) settings[r.key] = r.value;
  return c.json({
    profile: shapeProfile(profile),
    skills: skills.results,
    projects: (projects.results as any[]).map(shapeProject),
    services: services.results,
    experience: (experience.results as any[]).map(shapeExperience),
    education: education.results,
    testimonials: testimonials.results,
    settings,
  });
});

app.get('/api/projects', async (c) => {
  const search = (c.req.query('search') || '').trim();
  const category = (c.req.query('category') || '').trim();
  const where: string[] = [];
  const binds: any[] = [];
  if (category && category !== 'All') {
    where.push('category = ?');
    binds.push(category);
  }
  if (search) {
    where.push('(title LIKE ? OR short_desc LIKE ? OR long_desc LIKE ? OR category LIKE ? OR tech LIKE ?)');
    const like = `%${search}%`;
    binds.push(like, like, like, like, like);
  }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await c.env.DB
    .prepare(`SELECT * FROM aqpf_projects ${w} ORDER BY sort_order, id`)
    .bind(...binds).all();
  return c.json({ projects: (rows.results as any[]).map(shapeProject) });
});

app.get('/api/projects/:slug', async (c) => {
  const row: any = await c.env.DB.prepare('SELECT * FROM aqpf_projects WHERE slug = ?')
    .bind(c.req.param('slug')).first();
  if (!row) return c.json({ error: 'Project not found.' }, 404);
  return c.json({ project: shapeProject(row) });
});

app.post('/api/contact', rateLimit('contact', 10), async (c) => {
  const b = await body(c);
  if (!str(b.name, 2, 80)) return c.json({ error: 'Please enter your name (2-80 characters).' }, 400);
  if (!emailOk(b.email)) return c.json({ error: 'Please enter a valid email address.' }, 400);
  if (b.subject !== undefined && b.subject !== null && b.subject !== '' && !str(b.subject, 1, 140)) {
    return c.json({ error: 'Subject must be 140 characters or less.' }, 400);
  }
  if (!str(b.message, 5, 4000)) return c.json({ error: 'Message must be 5-4000 characters.' }, 400);
  const res = await c.env.DB
    .prepare('INSERT INTO aqpf_messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
    .bind(b.name.trim(), b.email.trim().toLowerCase(), String(b.subject || '').trim(), b.message.trim())
    .run();
  await log(c.env.DB, 'contact.create');
  return c.json({ ok: true, id: Number(res.meta.last_row_id) }, 201);
});

/* ---------------- auth (admin only — no register route exists) ---------------- */
app.post('/api/auth/login', rateLimit('login', 20), async (c) => {
  const b = await body(c);
  if (!str(b.username, 1, 160) || !str(b.password, 1, 200)) {
    return c.json({ error: 'Enter your username and password.' }, 400);
  }
  const row: any = await c.env.DB.prepare('SELECT * FROM aqpf_admin WHERE username = ?')
    .bind(b.username.trim().toLowerCase()).first();
  if (!row || !(await verifyPassword(b.password, row.password_hash, row.salt))) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }
  const admin: Admin = { id: row.id, username: row.username };
  const token = await signToken(admin, secret(c));
  await log(c.env.DB, 'auth.login');
  return c.json({ token, admin });
});

app.get('/api/auth/me', requireAdmin, (c) => c.json({ admin: c.get('admin') }));

app.post('/api/auth/change-password', requireAdmin, async (c) => {
  const b = await body(c);
  if (!str(b.currentPassword, 1, 200)) return c.json({ error: 'Enter your current password.' }, 400);
  if (!str(b.newPassword, 8, 200)) {
    return c.json({ error: 'New password must be at least 8 characters.' }, 400);
  }
  const row: any = await c.env.DB.prepare('SELECT * FROM aqpf_admin WHERE id = ?')
    .bind(c.get('admin')!.id).first();
  if (!row || !(await verifyPassword(b.currentPassword, row.password_hash, row.salt))) {
    return c.json({ error: 'Current password is incorrect.' }, 401);
  }
  const { hash, salt } = await hashPassword(b.newPassword);
  await c.env.DB.prepare('UPDATE aqpf_admin SET password_hash = ?, salt = ? WHERE id = ?')
    .bind(hash, salt, row.id).run();
  await log(c.env.DB, 'auth.change-password');
  return c.json({ ok: true });
});

/* ---------------- admin API ---------------- */
app.get('/api/admin/stats', requireAdmin, async (c) => {
  const s: any = await c.env.DB.prepare(`SELECT
    (SELECT COUNT(*) FROM aqpf_projects) AS projects,
    (SELECT COUNT(*) FROM aqpf_skills) AS skills,
    (SELECT COUNT(*) FROM aqpf_messages) AS messages,
    (SELECT COUNT(*) FROM aqpf_messages WHERE is_read = 0) AS unread`).first();
  const activity = await c.env.DB
    .prepare('SELECT id, action, created_at FROM aqpf_activity ORDER BY id DESC LIMIT 20').all();
  return c.json({
    projects: s.projects,
    skills: s.skills,
    messages: s.messages,
    unread: s.unread,
    activity: activity.results,
  });
});

/* ----- profile ----- */
app.get('/api/admin/profile', requireAdmin, async (c) => {
  const row: any = await c.env.DB.prepare('SELECT * FROM aqpf_profile WHERE id = 1').first();
  if (!row) return c.json({ error: 'Profile not initialised. Run the seed first.' }, 500);
  return c.json({ profile: shapeProfile(row) });
});

app.put('/api/admin/profile', requireAdmin, async (c) => {
  const b = await body(c);
  const existing: any = await c.env.DB.prepare('SELECT * FROM aqpf_profile WHERE id = 1').first();
  if (!existing) return c.json({ error: 'Profile not initialised. Run the seed first.' }, 500);
  const merged = { ...shapeProfile(existing), ...b };

  if (!str(merged.name, 2, 120)) return c.json({ error: 'name is required (2-120 characters).' }, 400);
  if (merged.email && !emailOk(merged.email)) return c.json({ error: 'email must be valid.' }, 400);
  for (const f of ['picture_url', 'linkedin', 'github']) {
    if (!urlOk(merged[f])) return c.json({ error: `${f} must be a valid URL or empty.` }, 400);
  }
  const textFields: Record<string, number> = {
    tagline: 300, about: 6000, location: 160, availability: 160, hero_badge: 160, footer_text: 300,
  };
  for (const [f, max] of Object.entries(textFields)) {
    if (merged[f] !== undefined && merged[f] !== null && !str(String(merged[f]), 0, max)) {
      return c.json({ error: `${f} is too long (max ${max}).` }, 400);
    }
  }
  const roles = parseJson(merged.roles, null);
  if (!Array.isArray(roles) || roles.some((r: any) => typeof r !== 'string' || r.length > 80)) {
    return c.json({ error: 'roles must be an array of strings.' }, 400);
  }
  const stats = parseJson(merged.stats, null);
  if (!Array.isArray(stats) || stats.some((s: any) => !s || typeof s !== 'object' || s.value === undefined || s.label === undefined)) {
    return c.json({ error: 'stats must be an array of {value, label}.' }, 400);
  }

  const values: Record<string, any> = {
    name: merged.name.trim(),
    roles: JSON.stringify(roles),
    tagline: String(merged.tagline || '').trim(),
    about: String(merged.about || '').trim(),
    picture_url: String(merged.picture_url || '').trim(),
    location: String(merged.location || '').trim(),
    availability: String(merged.availability || '').trim(),
    email: String(merged.email || '').trim().toLowerCase(),
    linkedin: String(merged.linkedin || '').trim(),
    github: String(merged.github || '').trim(),
    stats: JSON.stringify(stats.map((s: any) => ({ value: String(s.value), label: String(s.label) }))),
    hero_badge: String(merged.hero_badge || '').trim(),
    footer_text: String(merged.footer_text || '').trim(),
  };
  const cols = Object.keys(values);
  await c.env.DB.prepare(`UPDATE aqpf_profile SET ${cols.map((k) => `${k} = ?`).join(', ')} WHERE id = 1`)
    .bind(...cols.map((k) => values[k])).run();
  await log(c.env.DB, 'profile.update');
  const row: any = await c.env.DB.prepare('SELECT * FROM aqpf_profile WHERE id = 1').first();
  return c.json({ ok: true, profile: shapeProfile(row) });
});

/* ----- generic CRUD entities ----- */
type FieldDef = {
  key: string;
  type: 'text' | 'int' | 'bool' | 'url' | 'json';
  required?: boolean;
  min?: number;
  max?: number;
  allowed?: string[];
};
type EntityDef = {
  table: string;
  order: string;
  fields: FieldDef[];
  slugFrom?: string;
  shape?: (row: any) => any;
};

const ENTITIES: Record<string, EntityDef> = {
  skills: {
    table: 'aqpf_skills', order: 'sort_order, id',
    fields: [
      { key: 'name', type: 'text', required: true, min: 1, max: 80 },
      { key: 'category', type: 'text', required: true, min: 1, max: 80 },
      { key: 'sort_order', type: 'int', min: 0, max: 99999 },
    ],
  },
  projects: {
    table: 'aqpf_projects', order: 'sort_order, id', slugFrom: 'title', shape: shapeProject,
    fields: [
      { key: 'title', type: 'text', required: true, min: 2, max: 160 },
      { key: 'category', type: 'text', max: 80 },
      { key: 'short_desc', type: 'text', max: 600 },
      { key: 'long_desc', type: 'text', max: 12000 },
      { key: 'features', type: 'json' },
      { key: 'tech', type: 'json' },
      { key: 'image_url', type: 'url' },
      { key: 'live_url', type: 'url' },
      { key: 'github_url', type: 'url' },
      { key: 'featured', type: 'bool' },
      { key: 'sort_order', type: 'int', min: 0, max: 99999 },
    ],
  },
  services: {
    table: 'aqpf_services', order: 'sort_order, id',
    fields: [
      { key: 'title', type: 'text', required: true, min: 2, max: 120 },
      { key: 'description', type: 'text', max: 2000 },
      { key: 'icon', type: 'text', max: 60 },
      { key: 'sort_order', type: 'int', min: 0, max: 99999 },
    ],
  },
  experience: {
    table: 'aqpf_experience', order: 'sort_order, id', shape: shapeExperience,
    fields: [
      { key: 'role', type: 'text', required: true, min: 2, max: 140 },
      { key: 'company', type: 'text', max: 140 },
      { key: 'period', type: 'text', max: 80 },
      { key: 'bullets', type: 'json' },
      { key: 'sort_order', type: 'int', min: 0, max: 99999 },
    ],
  },
  education: {
    table: 'aqpf_education', order: 'sort_order, id',
    fields: [
      { key: 'kind', type: 'text', required: true, allowed: ['education', 'course'] },
      { key: 'title', type: 'text', required: true, min: 2, max: 160 },
      { key: 'institution', type: 'text', max: 160 },
      { key: 'year', type: 'text', max: 40 },
      { key: 'sort_order', type: 'int', min: 0, max: 99999 },
    ],
  },
  testimonials: {
    table: 'aqpf_testimonials', order: 'sort_order, id',
    fields: [
      { key: 'name', type: 'text', required: true, min: 2, max: 100 },
      { key: 'role', type: 'text', max: 140 },
      { key: 'quote', type: 'text', required: true, min: 3, max: 2000 },
      { key: 'sort_order', type: 'int', min: 0, max: 99999 },
    ],
  },
};

function cleanEntity(def: EntityDef, b: any): { values: Record<string, any> } | { error: string } {
  const values: Record<string, any> = {};
  for (const f of def.fields) {
    let v = b[f.key];
    if (f.type === 'bool') {
      values[f.key] = boolInt(v);
      continue;
    }
    if (f.type === 'int') {
      if (v === '' || v === null || v === undefined) {
        values[f.key] = 0;
        continue;
      }
      v = parseInt(v, 10);
      if (!Number.isFinite(v) || (f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max)) {
        return { error: `Invalid ${f.key}.` };
      }
      values[f.key] = v;
      continue;
    }
    if (f.type === 'url') {
      if (!urlOk(v)) return { error: `${f.key} must be a valid URL, a /path, or empty.` };
      values[f.key] = v ? String(v).trim() : '';
      continue;
    }
    if (f.type === 'json') {
      const arr = parseJson(v, null);
      if (arr === null || arr === undefined || arr === '') {
        values[f.key] = '[]';
        continue;
      }
      if (!Array.isArray(arr) || arr.length > 60 || arr.some((x: any) => typeof x !== 'string' || x.length > 500)) {
        return { error: `${f.key} must be an array of strings.` };
      }
      values[f.key] = JSON.stringify(arr);
      continue;
    }
    // text (numbers are stringified, e.g. education year 2026)
    v = v === null || v === undefined ? '' : String(v).trim();
    if (f.required && v.length < (f.min ?? 1)) return { error: `${f.key} is required.` };
    if (f.max && v.length > f.max) return { error: `${f.key} is too long (max ${f.max}).` };
    if (f.allowed && v && !f.allowed.includes(v)) return { error: `Invalid ${f.key}.` };
    values[f.key] = v;
  }
  return { values };
}

async function uniqueSlug(db: D1Database, table: string, base: string, excludeId?: number): Promise<string> {
  let slug = slugify(base);
  let n = 1;
  for (;;) {
    const row: any = await db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).bind(slug).first();
    if (!row || row.id === excludeId) return slug;
    n += 1;
    slug = `${slugify(base)}-${n}`;
  }
}

for (const [name, def] of Object.entries(ENTITIES)) {
  const shape = def.shape ?? ((r: any) => r);

  app.get(`/api/admin/${name}`, requireAdmin, async (c) => {
    const rows = await c.env.DB.prepare(`SELECT * FROM ${def.table} ORDER BY ${def.order}`).all();
    return c.json({ [name]: (rows.results as any[]).map(shape) });
  });

  app.post(`/api/admin/${name}`, requireAdmin, async (c) => {
    const b = await body(c);
    const cleaned = cleanEntity(def, b);
    if ('error' in cleaned) return c.json({ error: cleaned.error }, 400);
    const values = cleaned.values;
    if (def.slugFrom) {
      values.slug = await uniqueSlug(c.env.DB, def.table, b.slug ? String(b.slug) : String(values[def.slugFrom]));
    }
    const cols = Object.keys(values);
    const res = await c.env.DB
      .prepare(`INSERT INTO ${def.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
      .bind(...cols.map((k) => values[k])).run();
    const id = Number(res.meta.last_row_id);
    await log(c.env.DB, `${name}.create`);
    const row: any = await c.env.DB.prepare(`SELECT * FROM ${def.table} WHERE id = ?`).bind(id).first();
    return c.json({ ok: true, item: shape(row) }, 201);
  });

  app.put(`/api/admin/${name}/:id`, requireAdmin, async (c) => {
    const id = parseInt(c.req.param('id'), 10);
    if (!Number.isFinite(id)) return c.json({ error: 'Invalid id.' }, 400);
    const existing: any = await c.env.DB.prepare(`SELECT * FROM ${def.table} WHERE id = ?`).bind(id).first();
    if (!existing) return c.json({ error: 'Record not found.' }, 404);
    const b = await body(c);
    const cleaned = cleanEntity(def, { ...shape(existing), ...b });
    if ('error' in cleaned) return c.json({ error: cleaned.error }, 400);
    const values = cleaned.values;
    if (def.slugFrom && b.slug && slugify(String(b.slug)) !== existing.slug) {
      values.slug = await uniqueSlug(c.env.DB, def.table, String(b.slug), id);
    }
    const cols = Object.keys(values);
    await c.env.DB.prepare(`UPDATE ${def.table} SET ${cols.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`)
      .bind(...cols.map((k) => values[k]), id).run();
    await log(c.env.DB, `${name}.update`);
    const row: any = await c.env.DB.prepare(`SELECT * FROM ${def.table} WHERE id = ?`).bind(id).first();
    return c.json({ ok: true, item: shape(row) });
  });

  app.delete(`/api/admin/${name}/:id`, requireAdmin, async (c) => {
    const id = parseInt(c.req.param('id'), 10);
    if (!Number.isFinite(id)) return c.json({ error: 'Invalid id.' }, 400);
    const res = await c.env.DB.prepare(`DELETE FROM ${def.table} WHERE id = ?`).bind(id).run();
    if (!res.meta.changes) return c.json({ error: 'Record not found.' }, 404);
    await log(c.env.DB, `${name}.delete`);
    return c.json({ ok: true });
  });
}

/* ----- messages inbox ----- */
app.get('/api/admin/messages', requireAdmin, async (c) => {
  const rows = await c.env.DB
    .prepare('SELECT * FROM aqpf_messages ORDER BY is_read ASC, created_at DESC, id DESC').all();
  return c.json({ messages: rows.results });
});

app.patch('/api/admin/messages/:id', requireAdmin, async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isFinite(id)) return c.json({ error: 'Invalid id.' }, 400);
  const b = await body(c);
  if (b.is_read === undefined) return c.json({ error: 'is_read is required.' }, 400);
  const res = await c.env.DB.prepare('UPDATE aqpf_messages SET is_read = ? WHERE id = ?')
    .bind(boolInt(b.is_read), id).run();
  if (!res.meta.changes) return c.json({ error: 'Message not found.' }, 404);
  return c.json({ ok: true, is_read: boolInt(b.is_read) });
});

app.delete('/api/admin/messages/:id', requireAdmin, async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isFinite(id)) return c.json({ error: 'Invalid id.' }, 400);
  const res = await c.env.DB.prepare('DELETE FROM aqpf_messages WHERE id = ?').bind(id).run();
  if (!res.meta.changes) return c.json({ error: 'Message not found.' }, 404);
  await log(c.env.DB, 'messages.delete');
  return c.json({ ok: true });
});

/* ----- settings ----- */
app.get('/api/admin/settings', requireAdmin, async (c) => {
  const rows = await c.env.DB.prepare('SELECT key, value FROM aqpf_settings').all();
  const settings: Record<string, string> = {};
  for (const r of rows.results as any[]) settings[r.key] = r.value;
  return c.json({ settings });
});

app.put('/api/admin/settings', requireAdmin, async (c) => {
  const b = await body(c);
  const entries = Object.entries(b);
  if (!entries.length) return c.json({ error: 'No settings provided.' }, 400);
  for (const [key, value] of entries) {
    if (!/^[a-z0-9_]{1,60}$/i.test(key)) return c.json({ error: `Invalid setting key: ${key}` }, 400);
    if (typeof value !== 'string' || value.length > 2000) {
      return c.json({ error: `Setting ${key} must be a string (max 2000 characters).` }, 400);
    }
  }
  for (const [key, value] of entries) {
    await c.env.DB
      .prepare('INSERT INTO aqpf_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .bind(key, value).run();
  }
  await log(c.env.DB, 'settings.update');
  const rows = await c.env.DB.prepare('SELECT key, value FROM aqpf_settings').all();
  const settings: Record<string, string> = {};
  for (const r of rows.results as any[]) settings[r.key] = r.value;
  return c.json({ ok: true, settings });
});

app.notFound((c) => c.json({ error: 'Not found.' }, 404));
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Internal server error.' }, 500);
});

export default app;
