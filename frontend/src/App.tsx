import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, MapPin, ArrowUp, FolderSearch } from 'lucide-react';
import Home from './pages/Home';
const ProjectsPage = lazy(() => import('./pages/Projects').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('./pages/Projects').then((m) => ({ default: m.ProjectDetailPage })));
const AboutPage = lazy(() => import('./pages/Pages').then((m) => ({ default: m.AboutPage })));
const SkillsPage = lazy(() => import('./pages/Pages').then((m) => ({ default: m.SkillsPage })));
const ServicesPage = lazy(() => import('./pages/Pages').then((m) => ({ default: m.ServicesPage })));
const ExperiencePage = lazy(() => import('./pages/Pages').then((m) => ({ default: m.ExperiencePage })));
const ContactPage = lazy(() => import('./pages/Pages').then((m) => ({ default: m.ContactPage })));
const Login = lazy(() => import('./pages/Login'));
const Admin = lazy(() => import('./pages/admin/Admin'));
import { ToastProvider, useSite } from './components/ui';
import { SocialLinks } from './components/shared';

const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'Experience', to: '/experience' },
  { label: 'Contact', to: '/contact' },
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


const PAGE_META: Record<string, [string, string]> = {
  '/': ['Ameer Qasim — Full Stack Developer & AI Automation Expert', 'Full-stack web apps, AI automation with n8n, Meta & TikTok ads and Canva design. 15+ live projects by Ameer Qasim, based in Pakistan, working worldwide.'],
  '/about': ['About — Ameer Qasim', 'About Ameer Qasim: Full Stack Developer, AI Automation Expert and Digital Marketer building complete web products, n8n automations and ad campaigns.'],
  '/skills': ['Skills — Ameer Qasim', 'Frontend, backend, databases, AI & automation with n8n, digital marketing, graphic design and tools — every skill explained in detail.'],
  '/projects': ['Projects — Ameer Qasim', '15 live full-stack projects with real databases, auth and admin dashboards. Search and filter by category, open live demos and source code.'],
  '/services': ['Services — Ameer Qasim', 'Full-stack web development, AI automation with n8n, Meta & TikTok advertising and Canva graphic design — deliverables and process explained.'],
  '/experience': ['Experience — Ameer Qasim', 'Web Developer at Appverse Technologies, education and courses in Python, web development and AI automation.'],
  '/contact': ['Contact — Ameer Qasim', 'Start a project with Ameer Qasim: send a message or connect on Fiverr, Upwork, LinkedIn, GitHub or email.'],
};
function MetaManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const key = pathname.startsWith('/projects/') ? '/projects' : pathname;
    const meta = PAGE_META[key];
    if (!meta) return;
    document.title = meta[0];
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta[1]);
  }, [pathname]);
  return null;
}

function Logo({ className = 'h-11' }: { className?: string }) {
  return <img src="/logo.webp" width={167} height={110} alt="Ameer Qasim" className={`${className} w-auto shrink-0 object-contain`} />;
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
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className={`mx-auto w-full max-w-7xl rounded-2xl transition-all duration-300 sm:rounded-full ${scrolled || open ? 'glass-strong shadow-2xl shadow-black/50' : 'border border-white/8 bg-[#05050a]/55 backdrop-blur-xl'}`}>
        <div className="flex items-center gap-3 px-4 py-2.5 sm:gap-5 sm:px-6">
          <Link to="/" aria-label="Ameer Qasim — home" className="shrink-0 transition hover:opacity-90">
            <Logo className="h-12" />
          </Link>
          <nav className="mx-auto hidden items-center gap-6 xl:flex" aria-label="Main">
            {LINKS.map((l) => (
              <NavLink key={l.label} to={l.to} end={l.to === '/'}
                className={({ isActive }) => `nav-link whitespace-nowrap text-sm font-medium transition hover:text-white ${isActive ? 'active text-white' : 'text-slate-300'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/contact" className="btn-glow grad-bg ml-auto hidden shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white md:inline-flex xl:ml-0">
            Hire Me <ArrowRight size={15} />
          </Link>
          <button onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
            className="glass ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white md:ml-0 xl:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {open && (
          <nav className="grid gap-1 px-3 pb-4 pt-1 sm:grid-cols-2 xl:hidden" aria-label="Mobile">
            {LINKS.map((l) => (
              <NavLink key={l.label} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)}
                className={({ isActive }) => `rounded-xl px-4 py-3 font-display text-base font-semibold transition hover:bg-white/[0.05] hover:text-white ${isActive ? 'bg-white/[0.06] text-white' : 'text-slate-200'}`}>
                {l.label}
              </NavLink>
            ))}
            <Link to="/contact" onClick={() => setOpen(false)} className="btn-glow grad-bg mt-2 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white sm:col-span-2 md:hidden">
              Hire Me <ArrowRight size={15} />
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

function Footer() {
  const { data } = useSite();
  const p = data?.profile;
  return (
    <footer className="relative border-t border-white/8 bg-white/[0.015]">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.3fr_.8fr_1fr]">
        <div>
          <Link to="/" aria-label="Ameer Qasim — home" className="inline-block transition hover:opacity-90">
            <Logo className="h-16 sm:h-20" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">{p?.tagline || 'Full Stack Developer & AI Automation Expert building fast, scalable products.'}</p>
          {data && <SocialLinks data={data} size="sm" className="mt-5" />}
        </div>
        <nav aria-label="Footer">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm md:grid-cols-1">
            {LINKS.map((l) => <li key={l.label}><Link to={l.to} className="text-slate-400 transition hover:text-cyan-300">{l.label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            {p?.location && <li className="flex items-center gap-2.5"><MapPin size={15} className="shrink-0 text-violet-300" />{p.location}</li>}
            {p?.availability && <li className="flex items-center gap-2.5"><span className="pulse-dot h-2 w-2 shrink-0 rounded-full bg-emerald-400" />{p.availability}</li>}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Prefer a platform? Find me on Fiverr, Upwork, LinkedIn and GitHub using the buttons — or send a message directly.
          </p>
          <Link to="/contact" className="btn-glow grad-bg mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white">Start a Project <ArrowRight size={14} /></Link>
        </div>
      </div>
      <div className="border-t border-white/6">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-slate-400 sm:px-8">
          <p>© {new Date().getFullYear()} {p?.name || 'Ameer Qasim'}. All rights reserved.</p>
          <span className="flex items-center gap-5">
            <Link to="/login" className="transition hover:text-slate-300">Admin Login</Link>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 transition hover:text-cyan-300"><ArrowUp size={13} /> Back to top</button>
          </span>
        </div>
      </div>
    </footer>
  );
}

function WhatsAppButton() {
  const { data } = useSite();
  const raw = data?.settings?.whatsapp_number || '923482820260';
  const digits = raw.replace(/\D/g, '').replace(/^0/, '92');
  if (!digits) return null;
  return (
    <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] shadow-lg shadow-black/50 transition-transform duration-300 hover:scale-110 focus-visible:scale-110 sm:bottom-6 sm:right-6">
      <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#25d366]/40 [animation-duration:2.4s]" />
      <svg viewBox="0 0 24 24" className="relative h-8 w-8 fill-white transition-transform duration-300 group-hover:-rotate-6" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24m4.52 11.66c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.65-2.22-.43-.75.43-.7 1.22-2.33.14-.29.07-.54-.03-.75-.1-.21-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28" />
      </svg>
    </a>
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
    <div className="min-h-screen overflow-x-clip bg-[#05050a] text-slate-100 antialiased">
      <ScrollManager />
      <MetaManager />
      {!bare && <Nav />}
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/experience" element={<ExperiencePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/:section?" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      {!bare && <Footer />}
      {!bare && <WhatsAppButton />}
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
