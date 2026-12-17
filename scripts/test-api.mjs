#!/usr/bin/env node
/**
 * Automated API tests against a running worker.
 *
 *   API_URL=http://127.0.0.1:8787 \
 *   ADMIN_USERNAME=ameerqasim115@gmail.com ADMIN_PASSWORD='...' \
 *     node scripts/test-api.mjs
 *
 * Creates/edits/deletes its own throwaway records and restores the profile
 * tagline. The change-password test changes the password and changes it back.
 */
const BASE = (process.env.API_URL || 'http://127.0.0.1:8787').replace(/\/$/, '');
const USERNAME = process.env.ADMIN_USERNAME || '';
const PASSWORD = process.env.ADMIN_PASSWORD || '';
if (!USERNAME || !PASSWORD) {
  console.error('ADMIN_USERNAME and ADMIN_PASSWORD env vars are required.');
  process.exit(1);
}

let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, extra = '') {
  if (cond) {
    pass += 1;
    console.log(`  PASS ${name}`);
  } else {
    fail += 1;
    failures.push(name);
    console.log(`  FAIL ${name} ${extra}`);
  }
}

async function req(method, path, { body, token } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, data, headers: res.headers };
}

console.log(`Testing ${BASE}`);

/* health + site */
let r = await req('GET', '/api/health');
check('health 200 + service', r.status === 200 && r.data?.ok === true && r.data?.service === 'ameer-qasim-api');
check('security header nosniff', r.headers.get('x-content-type-options') === 'nosniff');

r = await req('GET', '/api/site');
const site = r.data || {};
check('site 200 + profile name', r.status === 200 && site.profile?.name === 'Ameer Qasim');
check('site roles parsed array (4)', Array.isArray(site.profile?.roles) && site.profile.roles.length === 4);
check('site stats parsed array (3)', Array.isArray(site.profile?.stats) && site.profile.stats.length === 3);
check('site skills = 45', site.skills?.length === 45, `got ${site.skills?.length}`);
check('site projects = 15', site.projects?.length === 15, `got ${site.projects?.length}`);
check('site featured = first 6', site.projects?.filter((p) => p.featured === 1).length === 6);
check('site project features/tech parsed', Array.isArray(site.projects?.[0]?.features) && site.projects[0].features.length > 0 && Array.isArray(site.projects[0].tech));
check('site services = 4', site.services?.length === 4);
check('site experience bullets parsed', Array.isArray(site.experience?.[0]?.bullets) && site.experience[0].bullets.length === 4);
check('site education = 4 (1 edu + 3 courses)', site.education?.length === 4);
check('site testimonials empty (none invented)', Array.isArray(site.testimonials) && site.testimonials.length === 0);
check('site settings object with hero_heading', typeof site.settings?.hero_heading === 'string');
check('site has no phone field', !('phone' in (site.profile || {})));

/* projects filter/search/detail */
r = await req('GET', '/api/projects?category=Real%20Estate');
check('projects category filter (2 real estate)', r.status === 200 && r.data.projects.length === 2 && r.data.projects.every((p) => p.category === 'Real Estate'), `got ${r.data?.projects?.length}`);
r = await req('GET', '/api/projects?search=kanban');
check('projects search kanban -> PlanForge', r.data?.projects?.length === 1 && r.data.projects[0].slug === 'planforge');
r = await req('GET', '/api/projects?search=zzz-no-match');
check('projects search no match -> []', r.status === 200 && r.data.projects.length === 0);
r = await req('GET', '/api/projects/keyhaven-estates');
check('project detail by slug', r.status === 200 && r.data.project.title === 'Keyhaven Estates' && r.data.project.live_url.startsWith('https://'));
r = await req('GET', '/api/projects/no-such-slug');
check('project detail 404', r.status === 404);

/* contact -> message */
r = await req('POST', '/api/contact', { body: { name: 'Test Visitor', email: 'visitor@example.com', subject: 'Hello', message: 'This is a test message.' } });
check('contact 201 + id', r.status === 201 && r.data.ok === true && typeof r.data.id === 'number');
const messageId = r.data?.id;
r = await req('POST', '/api/contact', { body: { name: 'X', email: 'not-an-email', message: 'hi' } });
check('contact validation 400', r.status === 400);

/* auth: no register, wrong login, good login */
r = await req('POST', '/api/auth/register', { body: { username: 'x@example.com', password: 'whatever123' } });
check('no register route -> 404', r.status === 404, `got ${r.status}`);
r = await req('POST', '/api/auth/login', { body: { username: USERNAME, password: 'definitely-wrong-password' } });
check('login wrong password -> 401', r.status === 401);
r = await req('POST', '/api/auth/login', { body: { username: USERNAME, password: PASSWORD } });
check('login ok -> token + admin', r.status === 200 && typeof r.data.token === 'string' && r.data.admin?.username === USERNAME.toLowerCase());
const token = r.data?.token;
r = await req('GET', '/api/auth/me', { token });
check('auth/me with token', r.status === 200 && r.data.admin?.username === USERNAME.toLowerCase());
r = await req('GET', '/api/auth/me');
check('auth/me without token -> 401', r.status === 401);

/* unauthenticated admin access */
for (const [method, path, body] of [
  ['GET', '/api/admin/stats'],
  ['PUT', '/api/admin/profile', { name: 'Hacker' }],
  ['POST', '/api/admin/projects', { title: 'Hacker Project' }],
  ['DELETE', '/api/admin/projects/1'],
  ['POST', '/api/admin/skills', { name: 'Hacking', category: 'Tools' }],
  ['GET', '/api/admin/messages'],
  ['PUT', '/api/admin/settings', { hero_heading: 'Hacked' }],
]) {
  const res = await req(method, path, { body });
  check(`unauth ${method} ${path} -> 401`, res.status === 401, `got ${res.status}`);
}

/* admin stats */
r = await req('GET', '/api/admin/stats', { token });
check('admin stats shape', r.status === 200 && r.data.projects === 15 && r.data.skills === 45 && typeof r.data.messages === 'number' && typeof r.data.unread === 'number' && Array.isArray(r.data.activity));

/* admin CRUD: project reflected in /api/site */
r = await req('POST', '/api/admin/projects', {
  token,
  body: { title: 'ZZ Test Project', category: 'Tool', short_desc: 'temp', long_desc: 'temp long', features: ['f1'], tech: ['Node.js'], image_url: '', live_url: 'https://example.com', github_url: '', featured: 0, sort_order: 999 },
});
check('admin create project 201 + slug', r.status === 201 && r.data.item?.slug === 'zz-test-project');
const projectId = r.data?.item?.id;
r = await req('GET', '/api/site');
check('created project reflected in /api/site (16)', r.data.projects.length === 16 && r.data.projects.some((p) => p.id === projectId));
r = await req('PUT', `/api/admin/projects/${projectId}`, { token, body: { title: 'ZZ Test Project Edited', featured: 1 } });
check('admin update project', r.status === 200 && r.data.item.title === 'ZZ Test Project Edited' && r.data.item.featured === 1 && r.data.item.category === 'Tool');
r = await req('POST', '/api/admin/projects', { token, body: { title: '' } });
check('admin create invalid project -> 400', r.status === 400);
r = await req('DELETE', `/api/admin/projects/${projectId}`, { token });
check('admin delete project', r.status === 200 && r.data.ok === true);
r = await req('GET', '/api/site');
check('deleted project gone from /api/site (15)', r.data.projects.length === 15);

/* admin CRUD: skill */
r = await req('POST', '/api/admin/skills', { token, body: { name: 'ZZ Test Skill', category: 'Tools', sort_order: 999 } });
check('admin create skill 201', r.status === 201 && r.data.item?.name === 'ZZ Test Skill');
const skillId = r.data?.item?.id;
r = await req('PUT', `/api/admin/skills/${skillId}`, { token, body: { name: 'ZZ Test Skill Edited' } });
check('admin update skill (category preserved)', r.status === 200 && r.data.item.name === 'ZZ Test Skill Edited' && r.data.item.category === 'Tools');
r = await req('GET', '/api/site');
check('edited skill reflected in /api/site', r.data.skills.some((s) => s.id === skillId && s.name === 'ZZ Test Skill Edited'));
r = await req('DELETE', `/api/admin/skills/${skillId}`, { token });
check('admin delete skill', r.status === 200);

/* admin CRUD: service/experience/education/testimonial smoke */
for (const [entity, payload, edit] of [
  ['services', { title: 'ZZ Service', description: 'd', icon: 'Code2', sort_order: 999 }, { title: 'ZZ Service Edited' }],
  ['experience', { role: 'ZZ Role', company: 'ZZ Co', period: '2026', bullets: ['b1'], sort_order: 999 }, { role: 'ZZ Role Edited' }],
  ['education', { kind: 'course', title: 'ZZ Course', institution: 'ZZ Inst', year: '2026', sort_order: 999 }, { title: 'ZZ Course Edited' }],
  ['testimonials', { name: 'ZZ Person', role: 'Client', quote: 'Great work!', sort_order: 999 }, { quote: 'Excellent work!' }],
]) {
  const created = await req('POST', `/api/admin/${entity}`, { token, body: payload });
  const id = created.data?.item?.id;
  check(`admin create ${entity}`, created.status === 201 && !!id);
  const updated = await req('PUT', `/api/admin/${entity}/${id}`, { token, body: edit });
  check(`admin update ${entity}`, updated.status === 200);
  const deleted = await req('DELETE', `/api/admin/${entity}/${id}`, { token });
  check(`admin delete ${entity}`, deleted.status === 200);
}

/* profile update reflected in /api/site, then restored */
r = await req('GET', '/api/site');
const originalTagline = r.data.profile.tagline;
const profile = r.data.profile;
r = await req('PUT', '/api/admin/profile', { token, body: { ...profile, tagline: 'ZZ temporary tagline' } });
check('admin update profile', r.status === 200 && r.data.profile.tagline === 'ZZ temporary tagline');
r = await req('GET', '/api/site');
check('profile change reflected in /api/site', r.data.profile.tagline === 'ZZ temporary tagline');
r = await req('PUT', '/api/admin/profile', { token, body: { ...profile, tagline: originalTagline } });
check('profile tagline restored', r.status === 200 && r.data.profile.tagline === originalTagline);

/* settings */
r = await req('PUT', '/api/admin/settings', { token, body: { zz_test_key: 'zz-value' } });
check('admin update settings', r.status === 200 && r.data.settings.zz_test_key === 'zz-value');
r = await req('GET', '/api/site');
check('settings reflected in /api/site', r.data.settings.zz_test_key === 'zz-value');

/* messages: list, mark read, delete */
r = await req('GET', '/api/admin/messages', { token });
check('admin messages list contains contact message', r.status === 200 && r.data.messages.some((m) => m.id === messageId && m.is_read === 0));
r = await req('PATCH', `/api/admin/messages/${messageId}`, { token, body: { is_read: 1 } });
check('admin mark message read', r.status === 200 && r.data.is_read === 1);
r = await req('GET', '/api/admin/messages', { token });
check('message now is_read=1', r.data.messages.find((m) => m.id === messageId)?.is_read === 1);
r = await req('DELETE', `/api/admin/messages/${messageId}`, { token });
check('admin delete message', r.status === 200 && r.data.ok === true);
r = await req('DELETE', `/api/admin/messages/${messageId}`, { token });
check('admin delete missing message -> 404', r.status === 404);

/* change password: wrong current, then change + change back */
r = await req('POST', '/api/auth/change-password', { token, body: { currentPassword: 'wrong-current', newPassword: 'NewPassword123!' } });
check('change-password wrong current -> 401', r.status === 401);
const tempPassword = `${PASSWORD}-changed`;
r = await req('POST', '/api/auth/change-password', { token, body: { currentPassword: PASSWORD, newPassword: tempPassword } });
check('change-password ok', r.status === 200 && r.data.ok === true);
r = await req('POST', '/api/auth/login', { body: { username: USERNAME, password: PASSWORD } });
check('old password no longer works -> 401', r.status === 401);
r = await req('POST', '/api/auth/login', { body: { username: USERNAME, password: tempPassword } });
check('login with new password', r.status === 200 && typeof r.data.token === 'string');
const token2 = r.data?.token;
r = await req('POST', '/api/auth/change-password', { token: token2, body: { currentPassword: tempPassword, newPassword: PASSWORD } });
check('change-password back to original', r.status === 200);
r = await req('POST', '/api/auth/login', { body: { username: USERNAME, password: PASSWORD } });
check('login with restored password', r.status === 200);

console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) console.log(`Failures: ${failures.join('; ')}`);
process.exit(fail ? 1 : 0);
