import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, ArrowLeft, Github, ExternalLink, CheckCircle2, Layers, FolderSearch } from 'lucide-react';
import { api, normalizeProject, type Project } from '../lib/api';
import { useSite, Reveal, SectionHead, ProjectCard, Loading } from '../components/ui';

export function ProjectsPage() {
  const { data, loading } = useSite();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [remote, setRemote] = useState<Project[] | null>(null);
  const [searching, setSearching] = useState(false);

  // Use the API search/filter endpoint when available; fall back to local filtering.
  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => {
      setSearching(true);
      const qs = new URLSearchParams();
      if (query.trim()) qs.set('search', query.trim());
      if (cat !== 'All') qs.set('category', cat);
      api<{ projects: Record<string, unknown>[] }>(`/api/projects?${qs.toString()}`)
        .then((r) => setRemote((r.projects || []).map(normalizeProject)))
        .catch(() => setRemote(null))
        .finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(t);
  }, [query, cat, data]);

  const categories = useMemo(() => ['All', ...new Set((data?.projects || []).map((p) => p.category).filter(Boolean))], [data]);
  const local = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.projects || []).filter((p) =>
      (cat === 'All' || p.category === cat) &&
      (!q || [p.title, p.category, p.short_desc, ...p.tech].join(' ').toLowerCase().includes(q)));
  }, [data, query, cat]);
  const shown = remote ?? local;

  if (loading || !data) return <div className="pt-24"><Loading label="Loading projects…" /></div>;
  return (
    <main className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-violet-600/18 blur-[130px]" aria-hidden />
      <div className="absolute -right-32 top-64 h-96 w-96 rounded-full bg-cyan-500/14 blur-[130px]" aria-hidden />
      <div className="relative">
        <SectionHead eyebrow="Portfolio" title="All" accent="Projects" sub={`${data.projects.length} live projects — full-stack platforms, dashboards, tools and landing pages, each with a real database, auth and admin panel where it counts.`} />
        <Reveal>
          <div className="glass flex flex-col gap-4 rounded-3xl p-4 sm:p-5 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects, tech, categories…" className="field !rounded-full !py-3 !pl-11" aria-label="Search projects" />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {categories.map((c) => (
                <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                  className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${cat === c ? 'grad-bg text-white shadow-lg shadow-violet-600/40' : 'border border-white/12 bg-white/[0.04] text-slate-300 hover:border-violet-400/50 hover:text-white'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-5 text-sm text-slate-400" aria-live="polite">
            {searching ? 'Searching…' : `Showing ${shown.length} of ${data.projects.length} projects${cat !== 'All' ? ` in ${cat}` : ''}${query.trim() ? ` matching “${query.trim()}”` : ''}`}
          </p>
        </Reveal>
        {shown.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => <ProjectCard key={p.id || p.slug} p={p} delay={(i % 3) * 70} />)}
          </div>
        ) : (
          <div className="glass mt-8 flex flex-col items-center rounded-3xl px-6 py-20 text-center">
            <FolderSearch size={42} className="text-violet-300" />
            <h3 className="mt-4 font-display text-xl font-bold text-white">No projects found</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-400">Try a different search term or category.</p>
            <button onClick={() => { setQuery(''); setCat('All'); }} className="btn-glow grad-bg mt-6 rounded-full px-6 py-2.5 text-sm font-bold text-white">Clear filters</button>
          </div>
        )}
      </div>
    </main>
  );
}

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { data, loading } = useSite();
  const [remote, setRemote] = useState<Project | null>(null);
  const [remoteDone, setRemoteDone] = useState(false);

  useEffect(() => {
    let on = true;
    api<{ project: Record<string, unknown> }>(`/api/projects/${encodeURIComponent(slug || '')}`)
      .then((r) => { if (on && r.project) setRemote(normalizeProject(r.project)); })
      .catch(() => {})
      .finally(() => { if (on) setRemoteDone(true); });
    return () => { on = false; };
  }, [slug]);

  if ((loading || !remoteDone) && !remote) return <div className="pt-24"><Loading label="Loading project…" /></div>;
  const p = remote || data?.projects.find((x) => x.slug === slug) || null;
  if (!p) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 pb-28 pt-44 text-center">
        <FolderSearch size={48} className="text-violet-300" />
        <h1 className="mt-5 font-display text-3xl font-bold text-white">Project not found</h1>
        <p className="mt-3 text-slate-400">This project may have been moved or renamed.</p>
        <Link to="/projects" className="btn-glow grad-bg mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"><ArrowLeft size={15} /> Back to Projects</Link>
      </main>
    );
  }
  const related = (data?.projects || []).filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 3);
  const more = related.length ? related : (data?.projects || []).filter((x) => x.slug !== p.slug && x.featured === 1).slice(0, 3);
  return (
    <main className="relative mx-auto w-full max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <div className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-violet-600/18 blur-[130px]" aria-hidden />
      <div className="relative">
        <Reveal>
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:gap-3 hover:text-cyan-300"><ArrowLeft size={15} /> All Projects</Link>
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <span className="glass rounded-full px-3.5 py-1.5 text-xs font-semibold text-cyan-200">{p.category}</span>
            {p.featured === 1 && <span className="grad-bg rounded-full px-3.5 py-1.5 text-xs font-bold text-white">Featured Project</span>}
          </div>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">{p.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-400 sm:text-lg">{p.short_desc}</p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white"><ExternalLink size={15} /> View Live Site</a>}
            {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition hover:border-violet-400/50"><Github size={16} /> GitHub Repository</a>}
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="ring-grad glass mt-11 overflow-hidden rounded-[2rem]">
            {p.image_url ? (
              <img src={p.image_url} alt={`${p.title} screenshot`} className="aspect-[16/9] w-full object-cover object-top" />
            ) : (
              <div className="flex aspect-[16/9] w-full items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,rgba(139,92,246,.45),transparent_55%),radial-gradient(ellipse_at_80%_90%,rgba(34,211,238,.4),transparent_55%),#0d0d1c]">
                <span className="font-display text-7xl font-bold grad-text">{p.title.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
              </div>
            )}
          </div>
        </Reveal>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.5fr_.9fr]">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">About this project</h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-400">
              {(p.long_desc || p.short_desc).split(/\n+/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
            </div>
            {p.features.length > 0 && (
              <>
                <h2 className="mt-10 font-display text-2xl font-bold text-white">Key features</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {p.features.map((f) => (
                    <li key={f} className="glass flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-sm text-slate-200"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-300" />{f}</li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>
          <Reveal delay={120}>
            <aside className="glass h-fit rounded-3xl p-6 lg:sticky lg:top-28">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white"><Layers size={18} className="text-violet-300" /> Tech stack</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.tech.map((t) => <span key={t} className="rounded-full border border-violet-400/25 bg-violet-400/10 px-3 py-1.5 text-[13px] font-medium text-violet-100">{t}</span>)}
                {!p.tech.length && <span className="text-sm text-slate-500">—</span>}
              </div>
              <dl className="mt-6 space-y-3 border-t border-white/8 pt-5 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Category</dt><dd className="font-semibold text-white">{p.category}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Status</dt><dd className="font-semibold text-emerald-300">Live</dd></div>
              </dl>
              <div className="mt-6 flex flex-col gap-2.5">
                {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="btn-glow grad-bg inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white"><ExternalLink size={14} /> Open Live Site</a>}
                {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="glass inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:border-cyan-400/50"><Github size={15} /> Source Code</a>}
              </div>
            </aside>
          </Reveal>
        </div>
        {more.length > 0 && (
          <section className="mt-20">
            <SectionHead eyebrow="Keep Exploring" title="More" accent="Projects" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((x, i) => <ProjectCard key={x.id} p={x} delay={i * 80} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
