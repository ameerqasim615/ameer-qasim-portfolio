import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard, User, Sparkles, FolderGit2, Briefcase, GraduationCap, Quote, Mail, Settings,
  KeyRound, LogOut, Plus, Pencil, Trash2, Search, Eye, EyeOff, Reply, ExternalLink, Star,
  Layers, Wrench, Inbox, Activity, Save, X, AlertTriangle, Menu, Globe,
} from 'lucide-react';
import { api, ApiError, normalizeSite, TOKEN_KEY, type SiteData, type Message, type Profile } from '../../lib/api';
import { useToast, loadSite } from '../../components/ui';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/skills', label: 'Skills', icon: Sparkles },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Quote },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/change-password', label: 'Change Password', icon: KeyRound },
];

/* ---------- generic CRUD ---------- */
type FieldType = 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'lines' | 'csv' | 'url' | 'image';
interface Field { key: string; label: string; type?: FieldType; required?: boolean; options?: string[]; placeholder?: string; help?: string; span?: boolean }
interface EntityCfg {
  title: string; singular: string; endpoint: string; fields: Field[];
  items: Record<string, unknown>[]; heading: (x: Record<string, unknown>) => string;
  sub: (x: Record<string, unknown>) => string; badge?: (x: Record<string, unknown>) => string | null;
}
const S = (v: unknown) => (v == null ? '' : String(v));
const slugify = (t: string) => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function Confirm({ title, body, onCancel, onConfirm, busy }: { title: string; body: string; onCancel: () => void; onConfirm: () => void; busy: boolean }) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <div className="glass-strong w-full max-w-sm rounded-3xl p-7 text-center shadow-2xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/40 bg-rose-400/10 text-rose-300"><AlertTriangle size={24} /></span>
        <h3 className="mt-4 font-display text-lg font-bold text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-400">{body}</p>
        <div className="mt-6 flex gap-3">
          <button onClick={onCancel} className="glass flex-1 rounded-full px-4 py-2.5 text-sm font-semibold text-white">Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="flex-1 rounded-full bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-400 disabled:opacity-60">{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </div>
    </div>
  );
}

function FieldInput({ f, value, onChange }: { f: Field; value: unknown; onChange: (v: unknown) => void }) {
  const label = <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">{f.label}{f.required ? ' *' : ''}</span>;
  if (f.type === 'checkbox') return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4.5 w-4.5 accent-violet-500" />
      <span className="text-sm font-medium text-slate-200">{f.label}</span>
    </label>
  );
  if (f.type === 'select') return (
    <label className="block">{label}
      <select className="field" value={S(value)} onChange={(e) => onChange(e.target.value)}>
        {(f.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
      </select>{f.help && <span className="mt-1 block text-xs text-slate-500">{f.help}</span>}</label>
  );
  if (f.type === 'textarea' || f.type === 'lines') return (
    <label className="block">{label}
      <textarea className="field min-h-28 resize-y" value={S(value)} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} />
      {f.help && <span className="mt-1 block text-xs text-slate-500">{f.help}</span>}</label>
  );
  return (
    <label className="block">{label}
      <input className="field" type={f.type === 'number' ? 'number' : f.type === 'url' || f.type === 'image' ? 'url' : 'text'}
        value={S(value)} onChange={(e) => onChange(f.type === 'number' ? e.target.value : e.target.value)} placeholder={f.placeholder} />
      {f.help && <span className="mt-1 block text-xs text-slate-500">{f.help}</span>}
      {f.type === 'image' && S(value) && <img src={S(value)} alt="Preview" className="mt-3 aspect-video w-full rounded-xl border border-white/10 object-cover object-top" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
    </label>
  );
}

function Crud({ cfg, reload }: { cfg: EntityCfg; reload: () => Promise<void> }) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null); // null=closed, {}=new
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Record<string, unknown> | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cfg.items;
    return cfg.items.filter((x) => JSON.stringify(x).toLowerCase().includes(q));
  }, [cfg.items, query]);

  function open(item?: Record<string, unknown>) {
    const f: Record<string, unknown> = {};
    for (const field of cfg.fields) {
      const v = item?.[field.key];
      if (field.type === 'lines') f[field.key] = Array.isArray(v) ? v.join('\n') : S(v);
      else if (field.type === 'csv') f[field.key] = Array.isArray(v) ? v.join(', ') : S(v);
      else if (field.type === 'checkbox') f[field.key] = v === 1 || v === true;
      else if (field.type === 'select') f[field.key] = S(v) || (field.options?.[0] ?? '');
      else if (field.type === 'number') f[field.key] = v ?? cfg.items.length + 1;
      else f[field.key] = S(v);
    }
    setForm(f); setEditing(item || {});
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    for (const field of cfg.fields) {
      if (field.required && !S(form[field.key]).trim()) { toast(`${field.label} is required.`, false); return; }
    }
    const payload: Record<string, unknown> = {};
    for (const field of cfg.fields) {
      const v = form[field.key];
      if (field.type === 'lines') payload[field.key] = S(v).split('\n').map((x) => x.trim()).filter(Boolean);
      else if (field.type === 'csv') payload[field.key] = S(v).split(',').map((x) => x.trim()).filter(Boolean);
      else if (field.type === 'checkbox') payload[field.key] = v ? 1 : 0;
      else if (field.type === 'number') payload[field.key] = Number(v) || 0;
      else payload[field.key] = S(v).trim();
    }
    if ('slug' in payload && !payload.slug && payload.title) payload.slug = slugify(S(payload.title));
    setBusy(true);
    try {
      const id = editing?.id;
      await api(id ? `${cfg.endpoint}/${id}` : cfg.endpoint, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) }, true);
      toast(`${cfg.singular} ${id ? 'updated' : 'created'} successfully.`);
      setEditing(null); await reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Save failed.', false); }
    finally { setBusy(false); }
  }

  async function doDelete() {
    if (!deleting) return; setBusy(true);
    try {
      await api(`${cfg.endpoint}/${deleting.id}`, { method: 'DELETE' }, true);
      toast(`${cfg.singular} deleted.`); setDeleting(null); await reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Delete failed.', false); }
    finally { setBusy(false); }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-2xl font-bold text-white">{cfg.title} <span className="ml-1 text-base font-semibold text-slate-500">({cfg.items.length})</span></h2>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <label className="relative">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${cfg.title.toLowerCase()}…`} className="field !w-56 !rounded-full !py-2.5 !pl-10" aria-label={`Search ${cfg.title}`} />
          </label>
          <button onClick={() => open()} className="btn-glow grad-bg inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white"><Plus size={15} /> Add {cfg.singular}</button>
        </div>
      </div>

      {editing !== null && (
        <form onSubmit={save} className="ring-grad glass mt-6 rounded-3xl p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">{editing.id ? `Edit ${cfg.singular}` : `New ${cfg.singular}`}</h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Close form" className="glass flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:text-white"><X size={15} /></button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {cfg.fields.map((f) => (
              <div key={f.key} className={f.span || f.type === 'textarea' || f.type === 'lines' ? 'sm:col-span-2' : ''}>
                <FieldInput f={f} value={form[f.key]} onChange={(v) => setForm((s) => ({ ...s, [f.key]: v }))} />
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button disabled={busy} className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white disabled:opacity-60"><Save size={15} /> {busy ? 'Saving…' : `Save ${cfg.singular}`}</button>
            <button type="button" onClick={() => setEditing(null)} className="glass rounded-full px-6 py-3 text-sm font-semibold text-white">Cancel</button>
          </div>
        </form>
      )}

      <div className="glass mt-6 overflow-hidden rounded-3xl">
        {filtered.length ? (
          <ul className="divide-y divide-white/6">
            {filtered.map((item) => (
              <li key={S(item.id)} className="flex flex-wrap items-center gap-3 px-5 py-4 transition hover:bg-white/[0.025]">
                {S(item.image_url) ? <img src={S(item.image_url)} alt="" className="h-12 w-[76px] shrink-0 rounded-lg border border-white/10 object-cover object-top" /> : null}
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-white">
                    <span className="truncate">{cfg.heading(item)}</span>
                    {cfg.badge?.(item) && <span className="grad-bg rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white">{cfg.badge(item)}</span>}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[13px] text-slate-400">{cfg.sub(item)}</p>
                </div>
                <span className="flex shrink-0 gap-2">
                  <button onClick={() => open(item)} aria-label={`Edit ${cfg.heading(item)}`} className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-violet-400/60 hover:text-white"><Pencil size={13} /> Edit</button>
                  <button onClick={() => setDeleting(item)} aria-label={`Delete ${cfg.heading(item)}`} className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20"><Trash2 size={13} /> Delete</button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-6 py-14 text-center text-sm text-slate-500">{query ? `No ${cfg.title.toLowerCase()} match “${query}”.` : `No ${cfg.title.toLowerCase()} yet. Click “Add ${cfg.singular}” to create one.`}</p>
        )}
      </div>
      {deleting && <Confirm title={`Delete ${cfg.singular}?`} body={`“${cfg.heading(deleting)}” will be permanently removed from the portfolio. This cannot be undone.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={doDelete} />}
    </section>
  );
}

/* ---------- profile / settings / messages / dashboard / password ---------- */
function ProfileEditor({ site, reload }: { site: SiteData; reload: () => Promise<void> }) {
  const toast = useToast();
  const p = site.profile;
  const [form, setForm] = useState<Profile>(p);
  const [rolesText, setRolesText] = useState((p.roles || []).join('\n'));
  const [busy, setBusy] = useState(false);
  useEffect(() => { setForm(site.profile); setRolesText((site.profile.roles || []).join('\n')); }, [site.profile]);
  const set = (k: keyof Profile, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { toast('Name is required.', false); return; }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { toast('Enter a valid email address.', false); return; }
    const roles = rolesText.split('\n').map((x) => x.trim()).filter(Boolean);
    const stats = form.stats.filter((s) => s.value.trim() || s.label.trim());
    setBusy(true);
    try {
      await api('/api/admin/profile', { method: 'PUT', body: JSON.stringify({ ...form, roles, stats }) }, true);
      toast('Profile saved. The homepage now shows the updated content.'); await reload();
    } catch (err) { toast(err instanceof Error ? err.message : 'Save failed.', false); }
    finally { setBusy(false); }
  }
  const text = (k: keyof Profile, label: string, ph = '', type = 'text') => (
    <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      <input className="field" type={type} value={S(form[k])} placeholder={ph} onChange={(e) => set(k, e.target.value)} /></label>
  );
  return (
    <section>
      <h2 className="font-display text-2xl font-bold text-white">Profile</h2>
      <p className="mt-1 text-sm text-slate-400">Everything shown in the hero, about section and footer.</p>
      <form onSubmit={save} className="ring-grad glass mt-6 rounded-3xl p-6">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Picture preview</span>
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_30%_10%,rgba(139,92,246,.4),transparent_60%),#0d0d1c]">
              {form.picture_url ? <img src={form.picture_url} alt="Profile preview" className="aspect-[4/4.4] w-full object-cover object-top" /> : <div className="flex aspect-[4/4.4] items-center justify-center text-sm text-slate-500">No picture</div>}
            </div>
            <div className="mt-4">{text('picture_url', 'Picture URL', '/ameer.webp')}</div>
          </div>
          <div className="grid content-start gap-5 sm:grid-cols-2">
            {text('name', 'Full name *', 'Ameer Qasim')}
            {text('hero_badge', 'Hero badge', 'Available for work')}
            {text('availability', 'Availability', 'Available for work')}
            {text('location', 'Location', 'Based in Pakistan · Working Worldwide')}
            {text('email', 'Email', 'you@example.com', 'email')}
            {text('linkedin', 'LinkedIn URL', 'https://linkedin.com/in/…', 'url')}
            {text('github', 'GitHub URL', 'https://github.com/…', 'url')}
            <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Roles (one per line, typed in hero)</span>
              <textarea className="field min-h-24 resize-y" value={rolesText} onChange={(e) => setRolesText(e.target.value)} placeholder={'Full Stack Developer\nAI Automation Expert'} /></label>
            <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Tagline</span>
              <textarea className="field min-h-20 resize-y" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} /></label>
            <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">About</span>
              <textarea className="field min-h-36 resize-y" value={form.about} onChange={(e) => set('about', e.target.value)} /></label>
            <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Footer text</span>
              <input className="field" value={form.footer_text} onChange={(e) => set('footer_text', e.target.value)} /></label>
          </div>
        </div>
        <div className="mt-8 border-t border-white/8 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white">Hero stats</h3>
            <button type="button" onClick={() => set('stats', [...form.stats, { value: '', label: '' }])} className="glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"><Plus size={13} /> Add stat</button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {form.stats.map((st, i) => (
              <div key={i} className="flex items-end gap-2">
                <label className="w-24 shrink-0"><span className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Value</span>
                  <input className="field" value={st.value} placeholder="15+" onChange={(e) => set('stats', form.stats.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} /></label>
                <label className="flex-1"><span className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Label</span>
                  <input className="field" value={st.label} placeholder="Live Projects" onChange={(e) => set('stats', form.stats.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} /></label>
                <button type="button" aria-label="Remove stat" onClick={() => set('stats', form.stats.filter((_, j) => j !== i))} className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-400/30 bg-rose-400/10 text-rose-200"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
        <button disabled={busy} className="btn-glow grad-bg mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white disabled:opacity-60"><Save size={15} /> {busy ? 'Saving…' : 'Save Profile'}</button>
      </form>
    </section>
  );
}

const SETTING_KEYS: [string, string][] = [
  ['fiverr_url', 'Fiverr profile URL'], ['upwork_url', 'Upwork profile URL'],
  ['whatsapp_number', 'WhatsApp number (with country code)'],
  ['about_intro', 'About page intro'], ['skills_intro', 'Skills page intro'],
  ['services_intro', 'Services page intro'], ['experience_intro', 'Experience page intro'],
  ['contact_sub', 'Contact page intro'], ['footer_text', 'Footer text'],
];
function SettingsEditor({ site, reload }: { site: SiteData; reload: () => Promise<void> }) {
  const toast = useToast();
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [newKey, setNewKey] = useState('');
  useEffect(() => { setValues(site.settings || {}); }, [site.settings]);
  const extra = Object.keys(values).filter((k) => !SETTING_KEYS.some(([key]) => key === k));
  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(values) }, true); toast('Settings saved.'); await reload(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Save failed.', false); }
    finally { setBusy(false); }
  }
  const row = (key: string, label: string) => (
    <label key={key} className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">{label} <span className="normal-case text-slate-600">({key})</span></span>
      {(values[key] || '').length > 90 || key.includes('intro') || key.includes('desc')
        ? <textarea className="field min-h-24 resize-y" value={values[key] || ''} placeholder="Leave empty to use the default" onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} />
        : <input className="field" value={values[key] || ''} placeholder="Leave empty to use the default" onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} />}</label>
  );
  return (
    <section>
      <h2 className="font-display text-2xl font-bold text-white">Settings</h2>
      <p className="mt-1 text-sm text-slate-400">Section headings and site-wide text. Empty values fall back to the built-in defaults.</p>
      <form onSubmit={save} className="ring-grad glass mt-6 rounded-3xl p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {SETTING_KEYS.map(([k, label]) => row(k, label))}
          {extra.map((k) => row(k, k.replace(/_/g, ' ')))}
        </div>
        <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-white/8 pt-5">
          <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Add custom setting key</span>
            <input className="field !w-64" value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="e.g. announcement_text" /></label>
          <button type="button" className="glass rounded-full px-5 py-2.5 text-sm font-semibold text-white"
            onClick={() => { const k = newKey.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_'); if (k && !(k in values)) { setValues((v) => ({ ...v, [k]: '' })); setNewKey(''); } }}>
            <Plus size={14} className="mr-1 inline" /> Add key
          </button>
        </div>
        <button disabled={busy} className="btn-glow grad-bg mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white disabled:opacity-60"><Save size={15} /> {busy ? 'Saving…' : 'Save Settings'}</button>
      </form>
    </section>
  );
}

function Messages({ reloadStats }: { reloadStats: () => void }) {
  const toast = useToast();
  const [msgs, setMsgs] = useState<Message[] | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [openId, setOpenId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api<{ messages?: Message[] } | Message[]>('/api/admin/messages', {}, true);
      setMsgs(Array.isArray(r) ? r : r.messages || []);
    } catch (err) { setMsgs([]); toast(err instanceof Error ? err.message : 'Could not load messages.', false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { load(); }, [load]);

  async function toggleRead(m: Message) {
    const next = m.is_read ? 0 : 1;
    setMsgs((list) => (list || []).map((x) => x.id === m.id ? { ...x, is_read: next } : x));
    try { await api(`/api/admin/messages/${m.id}`, { method: 'PATCH', body: JSON.stringify({ is_read: next }) }, true); reloadStats(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Update failed.', false); load(); }
  }
  async function doDelete() {
    if (!deleting) return; setBusy(true);
    try { await api(`/api/admin/messages/${deleting.id}`, { method: 'DELETE' }, true); toast('Message deleted.'); setDeleting(null); await load(); reloadStats(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Delete failed.', false); }
    finally { setBusy(false); }
  }
  const shown = (msgs || []).filter((m) =>
    (filter === 'all' || (filter === 'unread' ? !m.is_read : !!m.is_read)) &&
    (!query.trim() || JSON.stringify(m).toLowerCase().includes(query.trim().toLowerCase())));
  const unread = (msgs || []).filter((m) => !m.is_read).length;

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-2xl font-bold text-white">Messages {unread > 0 && <span className="grad-bg ml-1 rounded-full px-2.5 py-0.5 align-middle text-xs font-bold text-white">{unread} unread</span>}</h2>
        <label className="relative ml-auto">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search messages…" className="field !w-56 !rounded-full !py-2.5 !pl-10" aria-label="Search messages" />
        </label>
      </div>
      <div className="mt-5 flex gap-2">
        {(['all', 'unread', 'read'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-[13px] font-semibold capitalize transition ${filter === f ? 'grad-bg text-white' : 'border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'}`}>{f}</button>
        ))}
      </div>
      <div className="glass mt-5 overflow-hidden rounded-3xl">
        {msgs === null ? <p className="px-6 py-14 text-center text-sm text-slate-500">Loading messages…</p>
          : shown.length ? (
            <ul className="divide-y divide-white/6">
              {shown.map((m) => (
                <li key={m.id} className={`px-5 py-4 ${m.is_read ? '' : 'bg-violet-500/[0.06]'}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.is_read ? 'bg-slate-600' : 'bg-cyan-300'}`} aria-label={m.is_read ? 'Read' : 'Unread'} />
                    <button onClick={() => { setOpenId(openId === m.id ? null : m.id); if (!m.is_read) toggleRead(m); }} className="min-w-0 flex-1 text-left">
                      <span className={`block truncate ${m.is_read ? 'font-medium text-slate-300' : 'font-bold text-white'}`}>{m.subject || '(no subject)'}</span>
                      <span className="mt-0.5 block truncate text-[13px] text-slate-400">{m.name} · {m.email}{m.created_at ? ` · ${new Date(m.created_at.replace(' ', 'T')).toLocaleString()}` : ''}</span>
                    </button>
                    <span className="flex shrink-0 flex-wrap gap-2">
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`} className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 hover:text-white"><Reply size={13} /> Reply</a>
                      <button onClick={() => toggleRead(m)} className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400/60 hover:text-white">
                        {m.is_read ? <EyeOff size={13} /> : <Eye size={13} />} {m.is_read ? 'Mark unread' : 'Mark read'}
                      </button>
                      <button onClick={() => setDeleting(m)} aria-label="Delete message" className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/10 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-400/20"><Trash2 size={13} /> Delete</button>
                    </span>
                  </div>
                  {openId === m.id && <p className="mt-4 whitespace-pre-wrap rounded-2xl border border-white/8 bg-white/[0.03] px-5 py-4 text-sm leading-relaxed text-slate-300">{m.message}</p>}
                </li>
              ))}
            </ul>
          ) : <p className="flex flex-col items-center px-6 py-14 text-center text-sm text-slate-500"><Inbox size={36} className="mb-3 text-violet-300" />{query || filter !== 'all' ? 'No messages match this view.' : 'No messages yet. Contact-form submissions will appear here.'}</p>}
      </div>
      {deleting && <Confirm title="Delete message?" body={`The message from ${deleting.name} (${deleting.email}) will be permanently deleted.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={doDelete} />}
    </section>
  );
}

interface Stats { projects: number; skills: number; messages: number; unread: number; activity: { action: string; created_at: string }[] }
function Dashboard({ site, stats, go }: { site: SiteData; stats: Stats | null; go: (path: string) => void }) {
  const cards = [
    { label: 'Projects', value: stats?.projects ?? site.projects.length, icon: FolderGit2, to: '/admin/projects' },
    { label: 'Skills', value: stats?.skills ?? site.skills.length, icon: Sparkles, to: '/admin/skills' },
    { label: 'Messages', value: stats?.messages ?? 0, icon: Mail, to: '/admin/messages' },
    { label: 'Unread', value: stats?.unread ?? 0, icon: Inbox, to: '/admin/messages' },
  ];
  return (
    <section>
      <h2 className="font-display text-2xl font-bold text-white">Dashboard</h2>
      <p className="mt-1 text-sm text-slate-400">Welcome back, {site.profile.name}. Here's your portfolio at a glance.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <button key={c.label} onClick={() => go(c.to)} className="glass group rounded-3xl p-6 text-left transition hover:border-violet-400/50">
            <span className="grad-bg flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg shadow-violet-600/40 transition group-hover:scale-110"><c.icon size={20} /></span>
            <span className="mt-4 block font-display text-4xl font-bold text-white">{c.value}</span>
            <span className="mt-1 block text-sm text-slate-400">{c.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 font-display font-bold text-white"><Activity size={17} className="text-cyan-300" /> Recent activity</h3>
          {stats?.activity?.length ? (
            <ul className="mt-4 space-y-3">
              {stats.activity.slice(0, 10).map((a, i) => (
                <li key={i} className="flex items-start justify-between gap-4 border-b border-white/6 pb-3 text-sm last:border-0 last:pb-0">
                  <span className="text-slate-300">{a.action}</span>
                  {a.created_at && <span className="shrink-0 text-xs text-slate-500">{new Date(a.created_at.replace(' ', 'T')).toLocaleString()}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm text-slate-500">No activity recorded yet. Edits you make in this panel will show up here.</p>}
        </div>
        <div className="glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 font-display font-bold text-white"><Layers size={17} className="text-violet-300" /> Quick actions</h3>
          <div className="mt-4 grid gap-2.5">
            {[
              ['Edit profile & hero', '/admin/profile'], ['Add or edit a project', '/admin/projects'],
              ['Read contact messages', '/admin/messages'], ['Update section headings', '/admin/settings'],
            ].map(([label, to]) => (
              <button key={to} onClick={() => go(to)} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-left text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white">
                {label} <ExternalLink size={14} className="text-slate-500" />
              </button>
            ))}
            <Link to="/" className="grad-bg mt-1 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white"><Globe size={15} /> View live portfolio</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChangePassword() {
  const toast = useToast();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.current) { toast('Enter your current password.', false); return; }
    if (form.next.length < 8) { toast('New password must be at least 8 characters.', false); return; }
    if (form.next !== form.confirm) { toast('New passwords do not match.', false); return; }
    setBusy(true);
    try {
      await api('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword: form.current, newPassword: form.next }) }, true);
      toast('Password changed successfully. Use it next time you sign in.');
      setForm({ current: '', next: '', confirm: '' });
    } catch (err) { toast(err instanceof Error ? err.message : 'Could not change password.', false); }
    finally { setBusy(false); }
  }
  const field = (k: keyof typeof form, label: string, auto: string) => (
    <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      <input className="field" type="password" autoComplete={auto} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} /></label>
  );
  return (
    <section className="max-w-lg">
      <h2 className="font-display text-2xl font-bold text-white">Change Password</h2>
      <p className="mt-1 text-sm text-slate-400">Use a strong password of at least 8 characters.</p>
      <form onSubmit={submit} className="ring-grad glass mt-6 space-y-5 rounded-3xl p-6">
        {field('current', 'Current password', 'current-password')}
        {field('next', 'New password', 'new-password')}
        {field('confirm', 'Confirm new password', 'new-password')}
        <button disabled={busy} className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white disabled:opacity-60"><KeyRound size={15} /> {busy ? 'Updating…' : 'Update Password'}</button>
      </form>
    </section>
  );
}

/* ---------- shell ---------- */
export default function Admin() {
  const { section } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [site, setSite] = useState<SiteData | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const active = section || 'dashboard';

  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEY); navigate('/login', { replace: true }); }, [navigate]);
  const guard = useCallback((err: unknown) => {
    if (err instanceof ApiError && err.status === 401) { toast('Your session expired. Please sign in again.', false); logout(); return true; }
    return false;
  }, [logout, toast]);

  const loadStats = useCallback(async () => {
    try {
      const r = await api<Record<string, unknown>>('/api/admin/stats', {}, true);
      setStats({
        projects: Number(r.projects) || 0, skills: Number(r.skills) || 0,
        messages: Number(r.messages) || 0, unread: Number(r.unread) || 0,
        activity: (Array.isArray(r.activity) ? r.activity : []).map((a) =>
          typeof a === 'string' ? { action: a, created_at: '' } : { action: S((a as Record<string, unknown>).action), created_at: S((a as Record<string, unknown>).created_at) }),
      });
    } catch (err) { guard(err); }
  }, [guard]);

  const reload = useCallback(async () => {
    try {
      const raw = await api<Record<string, unknown>>('/api/site');
      setSite(normalizeSite(raw)); setError('');
      loadSite(true); loadStats();
    } catch (err) {
      if (!guard(err)) setError(err instanceof Error ? err.message : 'Could not load site data from the API.');
    }
  }, [guard, loadStats]);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) { navigate('/login', { replace: true }); return; }
    let on = true;
    api('/api/auth/me', {}, true)
      .then(() => { if (on) reload(); })
      .catch((err) => { if (on && !guard(err)) { setError(err instanceof Error ? err.message : 'Could not verify your session.'); reload(); } });
    loadStats();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const configs: Record<string, EntityCfg> = site ? {
    skills: {
      title: 'Skills', singular: 'Skill', endpoint: '/api/admin/skills',
      items: site.skills as unknown as Record<string, unknown>[],
      heading: (x) => S(x.name), sub: (x) => S(x.category),
      fields: [
        { key: 'name', label: 'Skill name', required: true, placeholder: 'React' },
        { key: 'category', label: 'Category', required: true, placeholder: 'Frontend', help: 'Skills are grouped by category on the homepage.' },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
      ],
    },
    projects: {
      title: 'Projects', singular: 'Project', endpoint: '/api/admin/projects',
      items: site.projects as unknown as Record<string, unknown>[],
      heading: (x) => S(x.title), sub: (x) => `${S(x.category)} · /projects/${S(x.slug)}`,
      badge: (x) => (Number(x.featured) === 1 ? '★ Featured' : null),
      fields: [
        { key: 'title', label: 'Title', required: true },
        { key: 'slug', label: 'Slug', placeholder: 'auto-generated from title', help: 'URL: /projects/your-slug' },
        { key: 'category', label: 'Category', required: true, placeholder: 'SaaS' },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
        { key: 'short_desc', label: 'Short description', type: 'textarea', required: true },
        { key: 'long_desc', label: 'Long description', type: 'textarea' },
        { key: 'features', label: 'Features (one per line)', type: 'lines' },
        { key: 'tech', label: 'Tech stack (comma separated)', type: 'csv', span: true, placeholder: 'React, TypeScript, Cloudflare Workers' },
        { key: 'image_url', label: 'Image URL', type: 'image', placeholder: '/projects/01.webp', help: 'Preview appears below. Leave empty for a gradient cover.' },
        { key: 'live_url', label: 'Live URL', type: 'url', placeholder: 'https://…' },
        { key: 'github_url', label: 'GitHub URL', type: 'url', placeholder: 'https://github.com/…' },
        { key: 'featured', label: 'Featured on homepage', type: 'checkbox' },
      ],
    },
    services: {
      title: 'Services', singular: 'Service', endpoint: '/api/admin/services',
      items: site.services as unknown as Record<string, unknown>[],
      heading: (x) => S(x.title), sub: (x) => S(x.description),
      fields: [
        { key: 'title', label: 'Title', required: true },
        { key: 'icon', label: 'Icon', type: 'select', options: ['code', 'bot', 'megaphone', 'palette', 'globe', 'database', 'wrench', 'layers'] },
        { key: 'description', label: 'Description', type: 'textarea', required: true },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
      ],
    },
    experience: {
      title: 'Experience', singular: 'Experience', endpoint: '/api/admin/experience',
      items: site.experience as unknown as Record<string, unknown>[],
      heading: (x) => S(x.role), sub: (x) => `${S(x.company)} · ${S(x.period)}`,
      fields: [
        { key: 'role', label: 'Role', required: true },
        { key: 'company', label: 'Company', required: true },
        { key: 'period', label: 'Period', required: true, placeholder: 'Oct 2026 – Present' },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
        { key: 'bullets', label: 'Bullet points (one per line)', type: 'lines' },
      ],
    },
    education: {
      title: 'Education', singular: 'Education', endpoint: '/api/admin/education',
      items: site.education as unknown as Record<string, unknown>[],
      heading: (x) => S(x.title), sub: (x) => `${S(x.institution)}${x.year ? ` · ${S(x.year)}` : ''} · ${S(x.kind)}`,
      fields: [
        { key: 'kind', label: 'Kind', type: 'select', options: ['education', 'course'] },
        { key: 'title', label: 'Title', required: true },
        { key: 'institution', label: 'Institution', required: true },
        { key: 'year', label: 'Year', placeholder: '2026' },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
      ],
    },
    testimonials: {
      title: 'Testimonials', singular: 'Testimonial', endpoint: '/api/admin/testimonials',
      items: site.testimonials as unknown as Record<string, unknown>[],
      heading: (x) => S(x.name), sub: (x) => `${S(x.role)} — ${S(x.quote)}`,
      fields: [
        { key: 'name', label: 'Client name', required: true },
        { key: 'role', label: 'Role / company', placeholder: 'CEO, Acme Inc.' },
        { key: 'quote', label: 'Quote', type: 'textarea', required: true },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
      ],
    },
  } : {};

  let body: ReactNode;
  if (!site) {
    body = error
      ? <div className="glass rounded-3xl px-6 py-16 text-center"><p className="font-display text-lg font-bold text-white">Could not load admin data</p><p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{error} Make sure the API is running and VITE_API_URL points to it.</p><button onClick={reload} className="btn-glow grad-bg mt-6 rounded-full px-6 py-2.5 text-sm font-bold text-white">Retry</button></div>
      : <div className="space-y-4" aria-busy="true"><div className="skeleton h-9 w-56 rounded-xl" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-36 rounded-3xl" />)}</div></div>;
  } else if (active === 'dashboard') body = <Dashboard site={site} stats={stats} go={(p) => navigate(p)} />;
  else if (active === 'profile') body = <ProfileEditor site={site} reload={reload} />;
  else if (active === 'settings') body = <SettingsEditor site={site} reload={reload} />;
  else if (active === 'messages') body = <Messages reloadStats={loadStats} />;
  else if (active === 'change-password') body = <ChangePassword />;
  else if (configs[active]) body = <Crud key={active} cfg={configs[active]} reload={reload} />;
  else body = <Dashboard site={site} stats={stats} go={(p) => navigate(p)} />;

  return (
    <div className="relative min-h-screen">
      <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-violet-600/15 blur-[130px]" aria-hidden />
      <header className="glass-strong sticky top-0 z-40 border-x-0 border-t-0 lg:hidden">
        <div className="flex items-center gap-3 px-5 py-3.5">
          <button onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle admin menu" className="glass flex h-9 w-9 items-center justify-center rounded-full text-white"><Menu size={17} /></button>
          <span className="font-display text-lg font-bold text-white">AMEER<span className="grad-text">.</span> <span className="text-sm font-medium text-slate-400">Admin</span></span>
          {stats && stats.unread > 0 && <span className="grad-bg ml-auto rounded-full px-2.5 py-0.5 text-xs font-bold text-white">{stats.unread} unread</span>}
        </div>
        {menuOpen && (
          <nav className="flex flex-wrap gap-2 px-5 pb-4" aria-label="Admin">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold ${isActive ? 'grad-bg text-white' : 'border border-white/12 text-slate-300'}`}>
                <n.icon size={14} /> {n.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/8 bg-[#07070f]/90 p-5 backdrop-blur-xl lg:flex">
        <Link to="/" className="px-2 font-display text-2xl font-bold tracking-tight text-white">AMEER<span className="grad-text">.</span></Link>
        <p className="px-2 pt-1 text-xs uppercase tracking-[0.2em] text-slate-500">Admin Panel</p>
        <nav className="mt-8 flex-1 space-y-1 overflow-y-auto" aria-label="Admin">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${isActive ? 'grad-bg font-bold text-white shadow-lg shadow-violet-600/30' : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'}`}>
              <n.icon size={17} /> {n.label}
              {n.label === 'Messages' && stats && stats.unread > 0 && <span className="ml-auto rounded-full bg-cyan-400 px-2 py-0.5 text-[11px] font-bold text-slate-950">{stats.unread}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-2 border-t border-white/8 pt-4">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white"><Globe size={17} /> View Portfolio</Link>
          <button onClick={() => { toast('Signed out. See you soon!'); logout(); }} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-300 transition hover:bg-rose-400/10"><LogOut size={17} /> Sign Out</button>
        </div>
      </aside>

      <main className="relative mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:ml-64 lg:w-[calc(100%-16rem)] lg:py-10">
        {body}
        <p className="mt-12 flex items-center gap-1.5 text-xs text-slate-600"><Star size={12} className="text-violet-400" /> Changes save to the database and appear on the public portfolio immediately.</p>
      </main>
    </div>
  );
}
