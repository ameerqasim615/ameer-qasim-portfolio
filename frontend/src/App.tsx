import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, Github, Linkedin, Mail, MapPin, ArrowUp, FolderSearch } from 'lucide-react';
import Home from './pages/Home';
import { ProjectsPage, ProjectDetailPage } from './pages/Projects';
import Login from './pages/Login';
import Admin from './pages/admin/Admin';
import { ToastProvider, useSite } from './components/ui';

const LINKS = [
  { label: 'Home', to: '/#home' }, { label: 'About', to: '/#about' }, { label: 'Skills', to: '/#skills' },
  { label: 'Projects', to: '/projects' }, { label: 'Services', to: '/#services' }, { label: 'Contact', to: '/#contact' },
];

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 80);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'border-b border-white/8 bg-[#05050a]/85 backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="mx-auto flex w-full max-w-7xl items-center gap-6 px-5 py-4 sm:px-8">
        <Link to="/" className="font-display text-[26px] font-bold tracking-tight text-white" aria-label="Ameer Qasim — home">AMEER<span className="grad-text">.</span></Link>
        <nav className="mx-auto hidden items-center gap-8 lg:flex" aria-label="Main">
          {LINKS.map((l) => l.to === '/projects' ? (
            <NavLink key={l.label} to={l.to} className={({ isActive }) => `nav-link text-sm font-medium transition hover:text-white ${isActive ? 'active text-white' : 'text-slate-300'}`}>{l.label}</NavLink>
          ) : (
            <Link key={l.label} to={l.to} className="nav-link text-sm font-medium text-slate-300 transition hover:text-white">{l.label}</Link>
          ))}
        </nav>
        <Link to="/#contact" className="btn-glow grad-bg ml-auto inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white lg:ml-0">Hire Me <ArrowRight size={15} /></Link>
        <button onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="glass flex h-10 w-10 items-center justify-center rounded-full text-white lg:hidden">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 px-5 pb-5 lg:hidden" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link key={l.label} to={l.to} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-display text-base font-semibold text-slate-200 transition hover:bg-white/[0.05] hover:text-white">{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { data } = useSite();
  const p = data?.profile;
  return (
    <footer className="relative border-t border-white/8 bg-white/[0.015]">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Link to="/" className="font-display text-3xl font-bold text-white">AMEER<span className="grad-text">.</span></Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">{p?.tagline || 'Full Stack Developer & AI Automation Expert building fast, scalable products.'}</p>
          <div className="mt-5 flex gap-2.5">
            {p?.github && <a href={p.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:-translate-y-0.5 hover:border-violet-400/60"><Github size={17} /></a>}
            {p?.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="glass flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:-translate-y-0.5 hover:border-cyan-400/60"><Linkedin size={17} /></a>}
            {p?.email && <a href={`mailto:${p.email}`} aria-label="Email" className="glass flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:-translate-y-0.5 hover:border-violet-400/60"><Mail size={17} /></a>}
          </div>
        </div>
        <nav aria-label="Footer">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {LINKS.map((l) => <li key={l.label}><Link to={l.to} className="text-slate-400 transition hover:text-cyan-300">{l.label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            {p?.email && <li className="flex items-center gap-2.5"><Mail size={15} className="shrink-0 text-cyan-300" /><a href={`mailto:${p.email}`} className="break-all transition hover:text-white">{p.email}</a></li>}
            {p?.location && <li className="flex items-center gap-2.5"><MapPin size={15} className="shrink-0 text-violet-300" />{p.location}</li>}
            {p?.availability && <li className="flex items-center gap-2.5"><span className="pulse-dot h-2 w-2 shrink-0 rounded-full bg-emerald-400" />{p.availability}</li>}
          </ul>
          <Link to="/#contact" className="btn-glow grad-bg mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white">Start a Project <ArrowRight size={14} /></Link>
        </div>
      </div>
      <div className="border-t border-white/6">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-slate-500 sm:px-8">
          <p>© {new Date().getFullYear()} {p?.name || 'Ameer Qasim'}. All rights reserved.{p?.footer_text ? ` ${p.footer_text}` : ''}</p>
          <span className="flex items-center gap-5">
            <Link to="/login" className="transition hover:text-slate-300">Admin Login</Link>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 transition hover:text-cyan-300"><ArrowUp size={13} /> Back to top</button>
          </span>
        </div>
      </div>
    </footer>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 pb-28 pt-48 text-center">
      <FolderSearch size={52} className="text-violet-300" />
      <h1 className="mt-5 font-display text-5xl font-bold text-white">404</h1>
      <p className="mt-3 text-slate-400">This page doesn't exist — but plenty of great projects do.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-glow grad-bg rounded-full px-6 py-3 text-sm font-bold text-white">Go Home</Link>
        <Link to="/projects" className="glass rounded-full px-6 py-3 text-sm font-semibold text-white">View Projects</Link>
      </div>
    </main>
  );
}

function Shell() {
  const { pathname } = useLocation();
  const bare = pathname.startsWith('/admin') || pathname === '/login';
  return (
    <div className="min-h-screen bg-[#05050a] text-slate-100 antialiased">
      <ScrollManager />
      {!bare && <Nav />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/:section?" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!bare && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </BrowserRouter>
  );
}
