import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type CSSProperties, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Github, ExternalLink, ArrowRight, Sparkles } from 'lucide-react';
import { api, normalizeSite, FALLBACK, type SiteData, type Project } from '../lib/api';

/* ---------------- Toasts ---------------- */
interface Toast { id: number; msg: string; ok: boolean }
const ToastCtx = createContext<(msg: string, ok?: boolean) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((msg: string, ok = true) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, msg, ok }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-[calc(100vw-2.5rem)]" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-in glass-strong flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm shadow-2xl ${t.ok ? 'border-emerald-400/40' : 'border-rose-400/40'}`}>
            {t.ok ? <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-400" size={18} /> : <XCircle className="mt-0.5 shrink-0 text-rose-400" size={18} />}
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------------- Site data (cached, graceful fallback) ---------------- */
let cache: Promise<{ data: SiteData; live: boolean }> | null = null;
export function loadSite(force = false) {
  if (!cache || force) {
    cache = api<Record<string, unknown>>('/api/site')
      .then((raw) => ({ data: normalizeSite(raw), live: true }))
      .catch(() => ({ data: FALLBACK, live: false }));
  }
  return cache;
}
export function useSite() {
  const [state, setState] = useState<{ data: SiteData | null; live: boolean; loading: boolean }>({ data: null, live: true, loading: true });
  useEffect(() => { let on = true; loadSite().then((r) => { if (on) setState({ data: r.data, live: r.live, loading: false }); }); return () => { on = false; }; }, []);
  return state;
}

/* ---------------- Reveal on scroll ---------------- */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('in'); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ '--d': `${delay}ms` } as CSSProperties}>{children}</div>;
}

/* ---------------- Animated counter ---------------- */
export function Counter({ value }: { value: string }) {
  const m = value.match(/^([\d,.]+)(.*)$/);
  const target = m ? parseFloat(m[1].replace(/,/g, '')) : NaN;
  const suffix = m ? m[2] : '';
  const [disp, setDisp] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (isNaN(target)) return;
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDisp(target); return; }
    let raf = 0;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600); setDisp(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]);
  if (isNaN(target)) return <span>{value}</span>;
  return <span ref={ref}>{disp.toLocaleString()}{suffix}</span>;
}

/* ---------------- Typing roles ---------------- */
export function Typing({ roles }: { roles: string[] }) {
  const list = roles.length ? roles : ['Full Stack Developer'];
  const [text, setText] = useState(list[0]);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setText(list[0]); return; }
    let ri = 0, ci = list[0].length, del = true, timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const word = list[ri % list.length];
      if (del) { ci--; if (ci <= 0) { del = false; ri++; } }
      else { ci++; if (ci >= word.length) { del = true; setText(word); timer = setTimeout(step, 2100); return; } }
      setText(list[ri % list.length].slice(0, Math.max(0, ci)));
      timer = setTimeout(step, del ? 34 : 68);
    };
    timer = setTimeout(step, 2100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roles.join('|')]);
  return <span className="grad-text">{text}<span className="caret ml-0.5 inline-block h-[0.95em] w-[3px] translate-y-[0.12em] rounded bg-cyan-300" aria-hidden /></span>;
}

/* ---------------- Section heading ---------------- */
export function SectionHead({ eyebrow, title, accent, sub }: { eyebrow: string; title: string; accent?: string; sub?: string }) {
  return (
    <Reveal>
      <div className="mb-10 sm:mb-14">
        <span className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-300">
          <Sparkles size={12} className="text-cyan-300" /> {eyebrow}
        </span>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">{title} {accent && <span className="grad-text">{accent}</span>}</h2>
        {sub && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">{sub}</p>}
      </div>
    </Reveal>
  );
}

/* ---------------- Magnetic tilt handler ---------------- */
export function tiltProps() {
  return {
    onMouseMove: (e: MouseEvent<HTMLElement>) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const el = e.currentTarget; const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
    },
    onMouseLeave: (e: MouseEvent<HTMLElement>) => { e.currentTarget.style.transform = ''; },
  };
}

/* ---------------- Project card ---------------- */
export function ProjectCard({ p, delay = 0 }: { p: Project; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article {...tiltProps()} className="tilt group glass flex h-full flex-col overflow-hidden rounded-3xl">
        <Link to={`/projects/${p.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#0d0d1c]" aria-label={p.title}>
          {p.image_url ? (
            <img src={p.image_url} alt={`${p.title} screenshot`} loading="lazy" className="card-img h-full w-full object-cover object-top" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,rgba(139,92,246,.45),transparent_55%),radial-gradient(ellipse_at_80%_90%,rgba(34,211,238,.4),transparent_55%),#0d0d1c]">
              <span className="font-display text-4xl font-bold grad-text">{p.title.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
            </div>
          )}
          <span className="glass-strong absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold text-cyan-200">{p.category}</span>
          {p.featured === 1 && <span className="grad-bg absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold text-white">Featured</span>}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05050a]/70 via-transparent to-transparent opacity-70" />
        </Link>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap gap-1.5">
            {p.tech.slice(0, 4).map((t) => <span key={t} className="rounded-md border border-violet-400/25 bg-violet-400/10 px-2 py-0.5 text-[11px] font-medium text-violet-200">{t}</span>)}
          </div>
          <h3 className="mt-3 font-display text-lg font-bold text-white sm:text-xl">
            <Link to={`/projects/${p.slug}`} className="transition hover:text-cyan-300">{p.title}</Link>
          </h3>
          <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">{p.short_desc}</p>
          <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
            {p.live_url ? (
              <a href={p.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition hover:gap-2.5 hover:text-cyan-200">
                Live Demo <ArrowRight size={15} />
              </a>
            ) : <span className="text-sm text-slate-500">Live demo soon</span>}
            <span className="flex gap-2">
              {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" aria-label={`${p.title} on GitHub`} className="glass flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:border-violet-400/60 hover:text-white"><Github size={16} /></a>}
              <Link to={`/projects/${p.slug}`} aria-label={`${p.title} details`} className="glass flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:border-cyan-400/60 hover:text-white"><ExternalLink size={15} /></Link>
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-24" aria-busy="true" aria-label={label}>
      <div className="skeleton h-10 w-64 rounded-xl" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton aspect-[4/3] rounded-3xl" />)}
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">{label}</p>
    </div>
  );
}
