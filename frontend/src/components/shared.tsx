import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Mail, MapPin, Github, Linkedin, Send, Code2, Bot, Megaphone, Palette,
  Layers, Database, Wrench, Globe, Sparkles, Workflow,
} from 'lucide-react';
import { api, type SiteData } from '../lib/api';
import { SOCIAL_DEFAULTS } from '../lib/content';
import { Reveal, useToast } from './ui';

export const SERVICE_ICONS: Record<string, typeof Code2> = {
  code: Code2, code2: Code2, bot: Bot, workflow: Workflow, megaphone: Megaphone,
  palette: Palette, globe: Globe, database: Database, wrench: Wrench, layers: Layers,
};
export const CAT_ICONS: Record<string, typeof Code2> = {
  Frontend: Code2, Backend: Layers, Databases: Database, 'AI & Automation': Bot,
  'Digital Marketing': Megaphone, 'Graphic Design': Palette, Tools: Wrench,
};

/* Brand glyphs Lucide doesn't ship (Fiverr / Upwork), drawn as clean letter marks. */
function FiverrIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.9 3.4c-.5 0-1 .2-1.4.5l-1.1 1c-.4.3-.9.5-1.4.5H6.2c-.7 0-1.2.5-1.2 1.2v12.8c0 .7.5 1.2 1.2 1.2h3.1c.7 0 1.2-.5 1.2-1.2v-4.9h3.9c.7 0 1.2-.5 1.2-1.2v-2.4c0-.7-.5-1.2-1.2-1.2h-3.9V8.2h5.2l1.6-1.4c.5-.4.7-1 .6-1.6-.1-.9-.9-1.8-2-1.8ZM19.6 15.2a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2Z" />
    </svg>
  );
}
function UpworkIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden>
      <path d="M4.5 4v7.2a4.6 4.6 0 0 0 9.2 0V6.4" />
      <path d="M13.7 10.2a4.4 4.4 0 1 1 5.8 4.2" />
      <path d="M19.5 10.4v9.6" />
    </svg>
  );
}

export interface Social { name: string; href: string; icon: ReactNode; hover: string }
export function socialList(data: SiteData): Social[] {
  const p = data.profile;
  const list: Social[] = [
    { name: 'Fiverr', href: p.fiverr || SOCIAL_DEFAULTS.fiverr, icon: <FiverrIcon />, hover: 'hover:border-emerald-400/60 hover:text-emerald-300' },
    { name: 'Upwork', href: p.upwork || SOCIAL_DEFAULTS.upwork, icon: <UpworkIcon />, hover: 'hover:border-lime-400/60 hover:text-lime-300' },
    { name: 'LinkedIn', href: p.linkedin || SOCIAL_DEFAULTS.linkedin, icon: <Linkedin size={16} />, hover: 'hover:border-sky-400/60 hover:text-sky-300' },
    { name: 'GitHub', href: p.github || SOCIAL_DEFAULTS.github, icon: <Github size={16} />, hover: 'hover:border-violet-400/60 hover:text-violet-300' },
  ];
  if (p.email) list.push({ name: 'Email', href: `mailto:${p.email}`, icon: <Mail size={16} />, hover: 'hover:border-cyan-400/60 hover:text-cyan-300' });
  return list.filter((s) => s.href);
}

/** Small square boxes: icon on top, name below. URLs never shown as text. */
export function SocialLinks({ data, size = 'md', className = '' }: { data: SiteData; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const box = size === 'lg' ? 'sm:h-24 sm:w-24 sm:text-sm' : size === 'sm' ? 'sm:h-[72px] sm:w-[72px] sm:text-xs' : 'sm:h-20 sm:w-20 sm:text-[13px]';
  return (
    <div className={`flex flex-nowrap gap-2 sm:flex-wrap sm:gap-3 ${className}`}>
      {socialList(data).map((s) => (
        <a key={s.name} href={s.href} {...(s.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}
          aria-label={`${s.name} profile`}
          className={`glass flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold text-slate-200 transition hover:-translate-y-1 sm:flex-none sm:gap-2 sm:rounded-2xl ${box} ${s.hover}`}>
          <span className="flex h-5 items-center sm:h-6">{s.icon}</span>
          <span className="max-w-full truncate px-0.5">{s.name}</span>
        </a>
      ))}
    </div>
  );
}

export function PageHero({ eyebrow, title, accent, sub }: { eyebrow: string; title: string; accent?: string; sub?: string }) {
  return (
    <div className="relative">
      <Reveal>
        <span className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-300">
          <Sparkles size={12} className="text-cyan-300" /> {eyebrow}
        </span>
        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
          {title} {accent && <span className="grad-text">{accent}</span>}
        </h1>
        {sub && <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-slate-400 sm:text-lg">{sub}</p>}
      </Reveal>
    </div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative overflow-hidden">
      <div className="grid-bg absolute inset-x-0 top-0 h-[560px]" aria-hidden />
      <div className="absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-violet-600/20 blur-[130px]" aria-hidden />
      <div className="absolute -right-32 top-64 h-[380px] w-[380px] rounded-full bg-cyan-500/15 blur-[130px]" aria-hidden />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">{children}</div>
    </main>
  );
}

export function CtaBand({ data }: { data: SiteData }) {
  return (
    <Reveal>
      <section className="ring-grad glass relative mt-20 overflow-hidden rounded-[2rem] px-6 py-12 text-center sm:px-12">
        <div className="absolute left-1/2 top-0 h-56 w-[520px] max-w-full -translate-x-1/2 rounded-full bg-violet-600/25 blur-[100px]" aria-hidden />
        <div className="relative">
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Have a project in mind? <span className="grad-text">Let's talk.</span></h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
            A website, an AI automation, or an ad campaign — tell me your goal and I'll reply with a clear plan.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3.5">
            <Link to="/contact" className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white">Start a Project <ArrowRight size={15} /></Link>
            <Link to="/projects" className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition hover:border-cyan-400/50">View My Work</Link>
          </div>
          <SocialLinks data={data} className="mt-8 justify-center" />
        </div>
      </section>
    </Reveal>
  );
}

export function ContactForm() {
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
  return (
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
  );
}

export function InfoCards({ data }: { data: SiteData }) {
  const p = data.profile;
  return (
    <ul className="hscroll hscroll-sm space-y-4 text-sm">
      {p.location && (
        <li className="glass flex items-center gap-3.5 rounded-2xl px-5 py-4">
          <MapPin className="shrink-0 text-violet-300" size={19} />
          <span><span className="block text-xs text-slate-400">Location</span><span className="font-semibold text-white">{p.location}</span></span>
        </li>
      )}
      {p.availability && (
        <li className="glass flex items-center gap-3.5 rounded-2xl px-5 py-4">
          <span className="pulse-dot h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400" />
          <span><span className="block text-xs text-slate-400">Availability</span><span className="font-semibold text-white">{p.availability}</span></span>
        </li>
      )}
    </ul>
  );
}
