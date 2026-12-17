import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Mail, MapPin, Github, Linkedin, Code2, Bot, Megaphone, Palette, Send,
  Briefcase, GraduationCap, Award, Quote, Atom, Hexagon, Workflow, Sparkles, CheckCircle2, Layers, Database, Wrench, Globe,
} from 'lucide-react';
import { api, type SiteData } from '../lib/api';
import { useSite, Reveal, Counter, Typing, SectionHead, ProjectCard, Loading, useToast, tiltProps } from '../components/ui';

const CHIPS = [
  { label: 'React', icon: Atom, color: 'text-cyan-300', cls: 'left-0 top-[16%] sm:-left-8', anim: 'anim-float' },
  { label: 'TypeScript', icon: null, badge: 'TS', color: 'text-sky-300', cls: 'right-0 top-[10%] sm:-right-6', anim: 'anim-float2' },
  { label: 'Node.js', icon: Hexagon, color: 'text-emerald-300', cls: 'left-0 top-[46%] sm:-left-10', anim: 'anim-float2' },
  { label: 'n8n', icon: Workflow, color: 'text-rose-300', cls: 'right-0 top-[44%] sm:-right-8', anim: 'anim-float' },
  { label: 'Next.js', icon: null, badge: 'N', color: 'text-white', cls: 'left-2 bottom-[16%] sm:-left-6', anim: 'anim-float' },
];
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37.7) % 100}%`, top: `${(i * 53.3) % 100}%`,
  size: 2 + (i % 3), delay: `${(i % 7) * 0.45}s`,
  bg: i % 2 ? 'rgba(34,211,238,.8)' : 'rgba(167,139,250,.8)',
}));
const SERVICE_ICONS: Record<string, typeof Code2> = { code: Code2, bot: Bot, megaphone: Megaphone, palette: Palette, globe: Globe, database: Database, wrench: Wrench, layers: Layers };
const CAT_ICONS: Record<string, typeof Code2> = { Frontend: Code2, Backend: Layers, Databases: Database, 'AI & Automation': Bot, 'Digital Marketing': Megaphone, 'Graphic Design': Palette, Tools: Wrench };

function Hero({ data }: { data: SiteData }) {
  const p = data.profile;
  const first = p.name.split(' ')[0] || 'Ameer';
  const rest = p.name.split(' ').slice(1).join(' ') || 'Qasim';
  return (
    <section id="home" className="relative overflow-hidden pt-28 sm:pt-36">
      <div className="grid-bg absolute inset-0" aria-hidden />
      <div className="absolute -left-40 top-0 h-[480px] w-[480px] rounded-full bg-violet-600/25 blur-[130px]" aria-hidden />
      <div className="absolute -right-32 top-40 h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[130px]" aria-hidden />
      {PARTICLES.map((pt, i) => <span key={i} className="particle" style={{ left: pt.left, top: pt.top, width: pt.size, height: pt.size, background: pt.bg, animationDelay: pt.delay }} aria-hidden />)}
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:pb-24">
        <div>
          <Reveal>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-emerald-300">
              <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" /> {p.hero_badge || p.availability || 'Available for work'}
            </span>
          </Reveal>
          <Reveal delay={90}>
            <h1 className="mt-6 font-display text-[17vw] font-bold leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-[6.2rem]">
              {first}<br /><span className="grad-text">{rest}</span>
            </h1>
            <div className="mt-3 h-[3px] w-56 max-w-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400 opacity-80" aria-hidden />
          </Reveal>
          <Reveal delay={180}>
            <p className="mt-6 min-h-[2.2em] font-display text-xl font-semibold text-slate-100 sm:text-2xl" aria-label={p.roles.join(', ')}>
              <Typing roles={p.roles} />
            </p>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base">{p.tagline}</p>
          </Reveal>
          <Reveal delay={260}>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/projects" className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white">View Projects <ArrowRight size={16} /></Link>
              <a href="#contact" className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition hover:border-cyan-400/50 hover:bg-white/8"><Mail size={16} /> Contact Me</a>
            </div>
          </Reveal>
          <Reveal delay={340}>
            <dl className="mt-11 flex flex-wrap gap-x-10 gap-y-6">
              {p.stats.map((st) => (
                <div key={st.label} className="border-l border-white/10 pl-5 first:border-0 first:pl-0">
                  <dt className="order-2 mt-1 block text-xs text-slate-400">{st.label}</dt>
                  <dd className="font-display text-3xl font-bold text-white sm:text-4xl"><Counter value={st.value} /></dd>
                </div>
              ))}
            </dl>
            <div className="mt-9 flex flex-wrap items-center gap-3 text-sm text-slate-400">
              {p.github && <a href={p.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:-translate-y-0.5 hover:border-violet-400/60"><Github size={17} /></a>}
              {p.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="glass flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:-translate-y-0.5 hover:border-cyan-400/60"><Linkedin size={17} /></a>}
              {p.email && <a href={`mailto:${p.email}`} aria-label="Email" className="glass flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:-translate-y-0.5 hover:border-violet-400/60"><Mail size={17} /></a>}
              {p.location && <span className="ml-1 inline-flex items-center gap-1.5"><MapPin size={15} className="text-cyan-300" /> {p.location}</span>}
            </div>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative mx-auto w-full max-w-[520px]">
          <div className="relative px-8 sm:px-12">
            <div className="anim-spin-slow absolute left-1/2 top-1/2 aspect-square w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-violet-400/25" aria-hidden />
            <div className="absolute left-1/2 top-1/2 aspect-square w-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_120deg,transparent,rgba(139,92,246,.35),transparent_30%,rgba(34,211,238,.35),transparent_62%)] blur-md" aria-hidden />
            <div className="ring-grad glass relative overflow-hidden rounded-[2rem]">
              <div className="dots-bg absolute inset-0 opacity-40" aria-hidden />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,.4),transparent_55%),radial-gradient(ellipse_at_85%_100%,rgba(34,211,238,.32),transparent_55%)]" aria-hidden />
              <span className="glass-strong absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-violet-200"><Sparkles size={12} className="text-cyan-300" /> Full Stack • AI</span>
              <img src={p.picture_url || '/ameer.png'} alt={p.name} className="relative mx-auto aspect-[4/4.4] w-full object-cover object-top" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0a0a18] to-transparent" aria-hidden />
            </div>
            {CHIPS.map((c) => (
              <div key={c.label} className={`${c.anim} glass-strong absolute z-20 flex w-[76px] flex-col items-center gap-1 rounded-2xl px-2 py-3 shadow-2xl sm:w-[88px] ${c.cls}`}>
                {c.icon ? <c.icon size={26} className={c.color} /> : <span className={`flex h-[26px] items-center font-display text-lg font-bold ${c.color}`}>{c.badge}</span>}
                <span className="text-[11px] font-medium text-slate-200">{c.label}</span>
              </div>
            ))}
            <div className="glass-strong relative z-20 mx-auto -mt-16 w-[88%] rounded-2xl p-4 shadow-2xl sm:-mt-20">
              <div className="mb-2.5 flex gap-1.5" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-rose-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /></div>
              <pre className="overflow-x-auto font-mono text-[11.5px] leading-relaxed text-slate-300 sm:text-xs"><code>
                <span className="text-violet-300">const</span> <span className="text-cyan-300">developer</span> = {'{\n'}
                {'  name: '}<span className="text-emerald-300">'{p.name}'</span>,{'\n'}
                {'  role: '}<span className="text-emerald-300">'{p.roles[0] || 'Full Stack'}'</span>,{'\n'}
                {'  focus: ['}<span className="text-emerald-300">'Web'</span>, <span className="text-emerald-300">'AI'</span>, <span className="text-emerald-300">'Automation'</span>],{'\n'}
                {'  coffee: '}<span className="text-amber-300">true</span>{'\n}'};
              </code></pre>
            </div>
            <div className="anim-float glass-strong absolute -bottom-4 right-0 z-20 hidden rounded-2xl px-4 py-3 shadow-2xl sm:block">
              <p className="flex items-center gap-1.5 text-sm font-bold text-white"><Bot size={15} className="text-cyan-300" /> AI Automation</p>
              <p className="mt-0.5 text-[11px] text-slate-400">Workflows • Agents • APIs</p>
            </div>
          </div>
        </Reveal>
      </div>
      <Marquee data={data} />
    </section>
  );
}

function Marquee({ data }: { data: SiteData }) {
  const names = useMemo(() => {
    const preferred = ['React', 'TypeScript', 'Next.js', 'Node.js', 'Express', 'Tailwind CSS', 'MongoDB', 'n8n Workflows', 'REST APIs', 'Cloudflare Workers', 'Hono', 'Docker', 'Figma', 'Meta Ads', 'TikTok Ads', 'Canva'];
    const have = new Set(data.skills.map((s) => s.name));
    const list = preferred.filter((x) => have.has(x));
    return list.length >= 6 ? list : data.skills.slice(0, 16).map((s) => s.name);
  }, [data.skills]);
  if (!names.length) return null;
  const row = [...names, ...names];
  return (
    <div className="marquee-wrap relative overflow-hidden border-y border-white/8 bg-white/[0.02] py-4" aria-hidden>
      <div className="marquee-track flex w-max items-center gap-8 pr-8">
        {row.map((name, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap text-sm font-medium text-slate-300">
            {name} <Sparkles size={12} className="text-violet-400" />
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#05050a] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#05050a] to-transparent" />
    </div>
  );
}

function Contact({ data }: { data: SiteData }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };
  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address.';
    if (form.subject.trim().length < 3) errs.subject = 'Please add a subject.';
    if (form.message.trim().length < 10) errs.message = 'Message should be at least 10 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) { toast('Please fix the highlighted fields.', false); return; }
    setBusy(true);
    try {
      await api('/api/contact', { method: 'POST', body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), subject: form.subject.trim(), message: form.message.trim() }) });
      toast('Message sent! I will get back to you soon.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) { toast(err instanceof Error ? err.message : 'Could not send message. Please try again.', false); }
    finally { setBusy(false); }
  }
  const p = data.profile;
  return (
    <section id="contact" className="relative mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="absolute left-1/2 top-1/3 h-80 w-[560px] max-w-full -translate-x-1/2 rounded-full bg-violet-600/15 blur-[120px]" aria-hidden />
      <div className="relative grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <SectionHead eyebrow="Contact" title="Let's build" accent="something great" sub={data.settings.contact_sub || 'Have a project, an automation idea, or a campaign to run? Send a message — I usually reply within a day.'} />
          <Reveal delay={120}>
            <ul className="space-y-4 text-sm">
              {p.email && <li><a href={`mailto:${p.email}`} className="glass flex items-center gap-3.5 rounded-2xl px-5 py-4 transition hover:border-violet-400/50"><Mail className="text-cyan-300" size={19} /><span><span className="block text-xs text-slate-400">Email me at</span><span className="font-semibold text-white">{p.email}</span></span></a></li>}
              {p.location && <li className="glass flex items-center gap-3.5 rounded-2xl px-5 py-4"><MapPin className="text-violet-300" size={19} /><span><span className="block text-xs text-slate-400">Location</span><span className="font-semibold text-white">{p.location}</span></span></li>}
              {p.availability && <li className="glass flex items-center gap-3.5 rounded-2xl px-5 py-4"><span className="pulse-dot h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400" /><span><span className="block text-xs text-slate-400">Availability</span><span className="font-semibold text-white">{p.availability}</span></span></li>}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={160}>
          <form onSubmit={submit} noValidate className="ring-grad glass rounded-3xl p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Your name *</span>
                <input className="field" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="John Smith" autoComplete="name" />
                {errors.name && <span className="mt-1 block text-xs text-rose-300">{errors.name}</span>}</label>
              <label className="block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Your email *</span>
                <input className="field" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" autoComplete="email" />
                {errors.email && <span className="mt-1 block text-xs text-rose-300">{errors.email}</span>}</label>
            </div>
            <label className="mt-5 block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Subject *</span>
              <input className="field" value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="New website / automation project" />
              {errors.subject && <span className="mt-1 block text-xs text-rose-300">{errors.subject}</span>}</label>
            <label className="mt-5 block"><span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Message *</span>
              <textarea className="field min-h-36 resize-y" value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Tell me about your project, timeline and goals…" />
              {errors.message && <span className="mt-1 block text-xs text-rose-300">{errors.message}</span>}</label>
            <button disabled={busy} className="btn-glow grad-bg mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white disabled:opacity-60 sm:w-auto">
              {busy ? 'Sending…' : <>Send Message <Send size={15} /></>}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const { data, loading, live } = useSite();
  const skillGroups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const sk of data?.skills || []) { if (!map.has(sk.category)) map.set(sk.category, []); map.get(sk.category)!.push(sk.name); }
    return [...map.entries()];
  }, [data]);
  if (loading || !data) return <div className="pt-24"><Loading label="Loading portfolio…" /></div>;
  const p = data.profile;
  const featured = data.projects.filter((x) => x.featured === 1);
  const shown = (featured.length ? featured : data.projects).slice(0, 6);
  const courses = data.education.filter((e) => e.kind === 'course');
  const edu = data.education.filter((e) => e.kind !== 'course');

  return (
    <main>
      {!live && <p className="mx-auto mt-20 w-fit max-w-[92vw] rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-center text-xs text-amber-200">Live API is unreachable right now — showing the latest saved content.</p>}
      <Hero data={data} />

      {/* About */}
      <section id="about" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[.85fr_1.15fr]">
          <Reveal>
            <div className="ring-grad glass relative mx-auto max-w-md overflow-hidden rounded-[2rem]">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgba(139,92,246,.4),transparent_55%),radial-gradient(ellipse_at_90%_95%,rgba(34,211,238,.3),transparent_55%)]" aria-hidden />
              <img src={p.picture_url || '/ameer.png'} alt={p.name} loading="lazy" className="relative aspect-[4/4.2] w-full object-cover object-top" />
              <div className="glass-strong absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl px-5 py-3.5">
                <span><span className="block font-display font-bold text-white">{p.name}</span><span className="text-xs text-slate-400">{p.roles[0]}</span></span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300"><span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" />{p.availability}</span>
              </div>
            </div>
          </Reveal>
          <div>
            <SectionHead eyebrow="About Me" title={data.settings.about_heading || 'Developer, automator,'} accent={data.settings.about_heading ? '' : 'marketer'} />
            <Reveal delay={100}>
              <div className="-mt-4 space-y-4 text-[15px] leading-relaxed text-slate-400 sm:text-base">
                {(p.about || p.tagline).split(/\n+/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
              </div>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {['15+ production websites live on Cloudflare', 'Real databases, auth & admin dashboards', 'AI workflows with n8n, Gemini & ChatGPT', 'Meta & TikTok ads + Canva creatives'].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm text-slate-300"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-300" />{t}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <a href="#contact" className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white">Hire Me <ArrowRight size={15} /></a>
                <Link to="/projects" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:border-violet-400/50">See My Work</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="relative scroll-mt-24 border-y border-white/6 bg-white/[0.015] py-20 sm:py-28">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <SectionHead eyebrow="My Stack" title={data.settings.skills_heading || 'Skills &'} accent={data.settings.skills_heading ? '' : 'Expertise'} sub="The tools I use every day to design, build, automate and grow digital products." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map(([cat, names], i) => {
              const Icon = CAT_ICONS[cat] || Sparkles;
              return (
                <Reveal key={cat} delay={(i % 3) * 90} className="h-full">
                  <div {...tiltProps()} className="tilt glass h-full rounded-3xl p-6">
                    <div className="flex items-center gap-3">
                      <span className="grad-bg flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg shadow-violet-600/40"><Icon size={20} /></span>
                      <h3 className="font-display text-lg font-bold text-white">{cat}</h3>
                      <span className="ml-auto text-xs font-semibold text-slate-500">{names.length}</span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {names.map((name) => <span key={name} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[13px] font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200">{name}</span>)}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Experience + Education */}
      <section id="experience" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <SectionHead eyebrow="Journey" title={data.settings.experience_heading || 'Experience &'} accent={data.settings.experience_heading ? '' : 'Education'} />
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <Reveal><h3 className="mb-7 flex items-center gap-2.5 font-display text-xl font-bold text-white"><Briefcase className="text-violet-300" size={20} /> Work Experience</h3></Reveal>
            <div className="relative space-y-6 border-l border-white/10 pl-7">
              {data.experience.map((ex, i) => (
                <Reveal key={ex.id} delay={i * 90}>
                  <article className="glass relative rounded-3xl p-6">
                    <span className="grad-bg absolute -left-[37px] top-7 h-4 w-4 rounded-full border-4 border-[#05050a]" aria-hidden />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-lg font-bold text-white">{ex.role}</h4>
                      <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-200">{ex.period}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold grad-text">{ex.company}</p>
                    {ex.bullets.length > 0 && (
                      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-400">
                        {ex.bullets.map((b, j) => <li key={j} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />{b}</li>)}
                      </ul>
                    )}
                  </article>
                </Reveal>
              ))}
              {!data.experience.length && <p className="text-sm text-slate-500">Experience will appear here soon.</p>}
            </div>
          </div>
          <div>
            <Reveal><h3 className="mb-7 flex items-center gap-2.5 font-display text-xl font-bold text-white"><GraduationCap className="text-cyan-300" size={21} /> Education & Courses</h3></Reveal>
            <div className="relative space-y-6 border-l border-white/10 pl-7">
              {[...edu, ...courses].map((ed, i) => (
                <Reveal key={ed.id} delay={i * 80}>
                  <article className="glass relative rounded-3xl p-6">
                    <span className="absolute -left-[37px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-4 border-[#05050a] bg-cyan-400" aria-hidden />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-lg font-bold text-white">{ed.title}</h4>
                      {ed.year && <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-[11px] font-semibold text-violet-200">{ed.year}</span>}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                      {ed.kind === 'course' ? <Award size={14} className="text-amber-300" /> : <GraduationCap size={14} className="text-cyan-300" />}
                      {ed.institution}{ed.kind === 'course' ? ' · Course' : ''}
                    </p>
                  </article>
                </Reveal>
              ))}
              {!data.education.length && <p className="text-sm text-slate-500">Education will appear here soon.</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section id="projects" className="relative scroll-mt-24 border-y border-white/6 bg-white/[0.015] py-20 sm:py-28">
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[130px]" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow="Selected Work" title={data.settings.projects_heading || 'Featured'} accent={data.settings.projects_heading ? '' : 'Projects'} sub="A selection of production-ready applications I've designed, built and deployed — from SaaS platforms to e-commerce, healthcare and AI automation systems." />
            <Reveal delay={120}><Link to="/projects" className="mb-10 inline-flex items-center gap-2 border-b border-cyan-400/50 pb-1 text-sm font-semibold text-white transition hover:gap-3 hover:text-cyan-300 sm:mb-14">View All Projects <ArrowRight size={15} /></Link></Reveal>
          </div>
          {shown.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((pr, i) => <ProjectCard key={pr.id} p={pr} delay={(i % 3) * 90} />)}
            </div>
          ) : <p className="text-sm text-slate-500">Projects will appear here soon.</p>}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <SectionHead eyebrow="What I Do" title={data.settings.services_heading || 'My'} accent={data.settings.services_heading ? '' : 'Services'} sub="One partner for your whole digital product — build it, automate it, market it." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.services.map((sv, i) => {
            const Icon = SERVICE_ICONS[(sv.icon || '').toLowerCase()] || Sparkles;
            return (
              <Reveal key={sv.id} delay={(i % 4) * 80} className="h-full">
                <article {...tiltProps()} className="tilt glass group h-full rounded-3xl p-6">
                  <span className="grad-bg flex h-13 w-13 items-center justify-center rounded-2xl p-3 text-white shadow-lg shadow-violet-600/40 transition group-hover:scale-110"><Icon size={24} /></span>
                  <h3 className="mt-5 font-display text-lg font-bold leading-snug text-white">{sv.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{sv.description}</p>
                  <a href="#contact" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition hover:gap-2.5">Start a project <ArrowRight size={14} /></a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Testimonials (only when real data exists) */}
      {data.testimonials.length > 0 && (
        <section id="testimonials" className="border-y border-white/6 bg-white/[0.015] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <SectionHead eyebrow="Kind Words" title="Client" accent="Testimonials" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.map((t, i) => (
                <Reveal key={t.id} delay={(i % 3) * 90} className="h-full">
                  <figure className="glass flex h-full flex-col rounded-3xl p-7">
                    <Quote className="text-violet-300" size={26} />
                    <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-slate-300">“{t.quote}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-white/8 pt-5">
                      <span className="grad-bg flex h-11 w-11 items-center justify-center rounded-full font-display font-bold text-white">{t.name.charAt(0)}</span>
                      <span><span className="block font-semibold text-white">{t.name}</span><span className="text-xs text-slate-400">{t.role}</span></span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <Contact data={data} />
    </main>
  );
}
