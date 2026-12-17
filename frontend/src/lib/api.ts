export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) || 'http://127.0.0.1:8787').replace(/\/$/, '');
export const TOKEN_KEY = 'aqpf_token';

export interface Stat { value: string; label: string }
export interface Profile {
  id?: number; name: string; roles: string[]; tagline: string; about: string;
  picture_url: string; location: string; availability: string; email: string;
  linkedin: string; github: string; fiverr: string; upwork: string; stats: Stat[]; hero_badge: string; footer_text: string;
}
export interface Skill { id: number; name: string; category: string; sort_order: number }
export interface Project {
  id: number; slug: string; title: string; category: string; short_desc: string; long_desc: string;
  features: string[]; tech: string[]; image_url: string; live_url: string; github_url: string;
  featured: number; sort_order: number;
}
export interface Service { id: number; title: string; description: string; icon: string; sort_order: number }
export interface Experience { id: number; role: string; company: string; period: string; bullets: string[]; sort_order: number }
export interface Education { id: number; kind: string; title: string; institution: string; year: string; sort_order: number }
export interface Testimonial { id: number; name: string; role: string; quote: string; sort_order: number }
export interface Message { id: number; name: string; email: string; subject: string; message: string; is_read: number; created_at: string }
export interface SiteData {
  profile: Profile; skills: Skill[]; projects: Project[]; services: Service[];
  experience: Experience[]; education: Education[]; testimonials: Testimonial[];
  settings: Record<string, string>;
}

export class ApiError extends Error { status: number; constructor(status: number, msg: string) { super(msg); this.status = status; } }

export async function api<T>(path: string, opts: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...((opts.headers as Record<string, string>) || {}) };
  if (auth) { const t = localStorage.getItem(TOKEN_KEY); if (t) headers.Authorization = `Bearer ${t}`; }
  let res: Response;
  try { res = await fetch(`${API_URL}${path}`, { ...opts, headers }); }
  catch { throw new ApiError(0, 'Could not reach the server. Please check your connection and try again.'); }
  const data = await res.json().catch(() => ({} as Record<string, unknown>));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string; message?: string }).error || (data as { message?: string }).message || `Request failed (${res.status})`);
  return data as T;
}

/* ---------- normalization: API may return JSON columns parsed or as strings ---------- */
function arr<T>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  if (typeof v === 'string') { try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return v ? [v as T] : []; } }
  return [];
}
const s = (v: unknown) => (v == null ? '' : String(v));
const n = (v: unknown) => Number(v) || 0;

export function normalizeSite(raw: Record<string, unknown>): SiteData {
  const p = (raw.profile || {}) as Record<string, unknown>;
  let settings: Record<string, string> = {};
  if (Array.isArray(raw.settings)) for (const r of raw.settings as Record<string, unknown>[]) settings[s(r.key)] = s(r.value);
  else if (raw.settings && typeof raw.settings === 'object') settings = Object.fromEntries(Object.entries(raw.settings as Record<string, unknown>).map(([k, v]) => [k, s(v)]));
  // Social profile URLs are admin-editable site settings (fiverr_url / upwork_url).
  const fiverr = s(p.fiverr) || settings.fiverr_url || '';
  const upwork = s(p.upwork) || settings.upwork_url || '';
  return {
    profile: {
      id: n(p.id) || 1, name: s(p.name) || 'Ameer Qasim', roles: arr<string>(p.roles),
      tagline: s(p.tagline), about: s(p.about), picture_url: s(p.picture_url) || '/ameer.webp',
      location: s(p.location), availability: s(p.availability), email: s(p.email),
      linkedin: s(p.linkedin), github: s(p.github), fiverr, upwork,
      stats: arr<Stat>(p.stats).map((x) => ({ value: s((x as Stat).value), label: s((x as Stat).label) })),
      hero_badge: s(p.hero_badge), footer_text: s(p.footer_text),
    },
    skills: arr<Record<string, unknown>>(raw.skills).map((x) => ({ id: n(x.id), name: s(x.name), category: s(x.category), sort_order: n(x.sort_order) })),
    projects: arr<Record<string, unknown>>(raw.projects).map(normalizeProject),
    services: arr<Record<string, unknown>>(raw.services).map((x) => ({ id: n(x.id), title: s(x.title), description: s(x.description), icon: s(x.icon), sort_order: n(x.sort_order) })),
    experience: arr<Record<string, unknown>>(raw.experience).map((x) => ({ id: n(x.id), role: s(x.role), company: s(x.company), period: s(x.period), bullets: arr<string>(x.bullets), sort_order: n(x.sort_order) })),
    education: arr<Record<string, unknown>>(raw.education).map((x) => ({ id: n(x.id), kind: s(x.kind) || 'education', title: s(x.title), institution: s(x.institution), year: s(x.year), sort_order: n(x.sort_order) })),
    testimonials: arr<Record<string, unknown>>(raw.testimonials).map((x) => ({ id: n(x.id), name: s(x.name), role: s(x.role), quote: s(x.quote), sort_order: n(x.sort_order) })),
    settings,
  };
}
export function normalizeProject(x: Record<string, unknown>): Project {
  return {
    id: n(x.id), slug: s(x.slug), title: s(x.title), category: s(x.category),
    short_desc: s(x.short_desc), long_desc: s(x.long_desc), features: arr<string>(x.features),
    tech: arr<string>(x.tech), image_url: s(x.image_url), live_url: s(x.live_url),
    github_url: s(x.github_url), featured: n(x.featured), sort_order: n(x.sort_order),
  };
}

/* ---------- bundled fallback (from SPEC seed) so the site is never blank if the API is down ---------- */
const P = (id: number, slug: string, title: string, category: string, short: string, img: string, live: string, gh: string, tech: string[]): Project => ({
  id, slug, title, category, short_desc: short, long_desc: short, features: [], tech,
  image_url: img, live_url: live, github_url: `https://github.com/ameerqasim615/${gh}`,
  featured: 0, sort_order: id,
});
const STACK = ['React', 'TypeScript', 'Cloudflare Workers', 'D1 Database', 'Tailwind CSS'];
export const FALLBACK: SiteData = {
  profile: {
    id: 1, name: 'Ameer Qasim',
    roles: ['Full Stack Developer', 'AI Automation Expert', 'n8n Workflow Builder', 'Digital Marketer'],
    tagline: 'I build fast, scalable web applications and intelligent automations that turn ideas into real products — from clean APIs and modern frontends to AI-powered workflows that save time.',
    about: 'Full Stack Developer and AI Automation Expert based in Pakistan, working worldwide. I design, build and deploy complete web products — modern React frontends, secure APIs, real databases, admin dashboards and AI-powered n8n automations — and I also run Meta & TikTok ad campaigns and design creatives with Canva. Every project I ship is live, tested and running on free Cloudflare hosting.',
    picture_url: '/ameer.webp', location: 'Based in Pakistan · Working Worldwide',
    availability: 'Available for work', email: 'ameerqasim115@gmail.com',
    linkedin: 'https://linkedin.com/in/ameer-qasim-67b64a423', github: 'https://github.com/ameerqasim615',
    fiverr: 'https://www.fiverr.com/s/Dm5adBA', upwork: 'https://www.upwork.com/freelancers/~0151eddc902ac5aabf?mp_source=share',
    stats: [{ value: '15+', label: 'Live Projects' }, { value: '592+', label: 'API Tests Passed' }, { value: '15', label: 'GitHub Repositories' }],
    hero_badge: 'Available for work', footer_text: 'Built with React, TypeScript & Cloudflare.',
  },
  skills: [
    ...['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Bootstrap', 'Responsive Design'].map((name, i) => ({ id: i + 1, name, category: 'Frontend', sort_order: i })),
    ...['Node.js', 'Express', 'PHP', 'Python', 'REST APIs', 'Cloudflare Workers', 'Hono'].map((name, i) => ({ id: 20 + i, name, category: 'Backend', sort_order: i })),
    ...['MongoDB', 'MySQL', 'SQLite / D1', 'Database Design', 'CRUD Operations'].map((name, i) => ({ id: 40 + i, name, category: 'Databases', sort_order: i })),
    ...['n8n Workflows', 'Gemini API', 'ChatGPT', 'AI Prompt Engineering', 'AI Chatbots', 'WhatsApp Automation', 'Email Automation', 'API Integration'].map((name, i) => ({ id: 60 + i, name, category: 'AI & Automation', sort_order: i })),
    ...['Meta Ads', 'TikTok Ads', 'Audience Targeting', 'Campaign Management', 'Campaign Optimization'].map((name, i) => ({ id: 80 + i, name, category: 'Digital Marketing', sort_order: i })),
    ...['Canva', 'Social Media Designs', 'Ad Creatives', 'Marketing Banners'].map((name, i) => ({ id: 100 + i, name, category: 'Graphic Design', sort_order: i })),
    ...['Git', 'GitHub', 'VS Code', 'Docker', 'Postman', 'Figma', 'Cloudflare'].map((name, i) => ({ id: 120 + i, name, category: 'Tools', sort_order: i })),
  ],
  projects: [
    P(1, 'keyhaven-estates', 'Keyhaven Estates', 'Real Estate', 'Full-stack real estate platform with property listings, search & filters, agent profiles, saved homes and an admin dashboard.', '/projects/01.webp', 'https://keyhaven-estates.pages.dev', 'keyhaven-estates-real-estate', STACK),
    P(2, 'amplivo', 'Amplivo', 'Digital Marketing', 'Digital marketing agency website with services, case studies, blog, lead capture and a full admin CMS.', '/projects/02.webp', 'https://amplivo-agency.pages.dev', 'amplivo-digital-marketing-agency', STACK),
    P(3, 'atelier-noir', 'ATELIER NOIR', 'E-Commerce', 'Premium fashion e-commerce store with cart, checkout, orders, wishlist and admin product management.', '/projects/03.webp', 'https://atelier-noir-store.pages.dev', 'atelier-noir-ecommerce-fashion-store', STACK),
    P(4, 'saffron-ember', 'Saffron Ember', 'Restaurant', 'Restaurant website with menu, table reservations, online ordering flow and admin management.', '/projects/04.webp', 'https://saffron-ember-aiy.pages.dev', 'saffron-ember-restaurant', STACK),
    P(5, 'planforge', 'PlanForge', 'SaaS', 'SaaS project-management app with boards, tasks, teams, dashboards and role-based access.', '/projects/05.webp', 'https://planforge-pm.pages.dev', 'planforge-saas-project-management', STACK),
    P(6, 'shifacare-clinic', 'ShifaCare Clinic', 'Healthcare', 'Medical clinic platform with doctor profiles, appointment booking and an admin dashboard.', '/projects/06.webp', 'https://shifacare-clinic.pages.dev', 'shifacare-medical-clinic', STACK),
    P(7, 'solara-journeys', 'Solara Journeys', 'Travel', 'Travel booking platform with destinations, tour packages, booking flow and admin controls.', '/projects/07.webp', 'https://solara-journeys.pages.dev', 'solara-journeys-travel-booking', STACK),
    P(8, 'learnloop-academy', 'LearnLoop Academy', 'LMS', 'Learning management system with courses, lessons, student dashboards and progress tracking.', '/projects/08.webp', 'https://learnloop-academy.pages.dev', 'learnloop-academy-lms', STACK),
    P(9, 'ironforge-builders', 'IronForge Builders', 'Construction', 'Construction company website with projects portfolio, services, quote requests and admin CMS.', '/projects/09.webp', 'https://ironforge-builders.pages.dev', 'ironforge-builders-construction', STACK),
    P(10, 'alex-carter-portfolio', 'Alex Carter Portfolio (Demo)', 'Portfolio', 'Demo creative portfolio template with projects, services, blog, testimonials and a full admin CMS.', '/projects/10.webp', 'https://alex-carter-portfolio-dzo.pages.dev', 'alex-carter-creative-portfolio', STACK),
    P(11, 'cybershield', 'CyberShield', 'Landing Page', 'Cybersecurity SaaS landing page built with pure HTML5/CSS3 — Lighthouse Accessibility, Best Practices & SEO at 100.', '/projects/cybershield.webp', 'https://cybershield-landing.pages.dev', 'CyberShield', ['HTML5', 'CSS3', 'Responsive Design']),
    P(12, 'estate-gold', 'Estate Gold', 'Real Estate', 'Luxury real estate website with property showcases and lead generation.', '/projects/estate-gold.webp', 'https://estate-gold.pages.dev', 'estate-gold', ['React', 'TypeScript', 'Tailwind CSS']),
    P(13, 'tokenstudio', 'TokenStudio', 'Design System', 'CSS design-token and component system with a live component gallery.', '/projects/tokenstudio.webp', 'https://css-token-component-set.pages.dev', 'css-token-component-set', ['CSS3', 'Design Tokens', 'HTML5']),
    P(14, 'securepass-generator', 'SecurePass Generator', 'Tool', 'Secure password generator tool with strength options and one-click copy.', '/projects/securepass.webp', 'https://securepass-generator-b1h.pages.dev', 'SecurePass-Generator', ['JavaScript', 'HTML5', 'CSS3']),
    P(15, 'nexa-saas-dashboard', 'Nexa SaaS Dashboard', 'Dashboard', 'SaaS analytics dashboard with charts, widgets and a modern dark UI.', '/projects/nexa.webp', 'https://nexa-saas-dashboard.pages.dev', 'nexa-saas-dashboard', ['React', 'TypeScript', 'Charts']),
  ],
  services: [
    { id: 1, title: 'Full-Stack Web Development', description: 'Complete web applications — React/Next.js frontends, Node.js & Cloudflare Workers APIs, real databases, auth, admin dashboards and deployment on free hosting.', icon: 'code', sort_order: 1 },
    { id: 2, title: 'AI Automation with n8n', description: 'Intelligent workflows that save hours: AI chatbots, WhatsApp & email automation, API integrations and Gemini/ChatGPT-powered processes.', icon: 'bot', sort_order: 2 },
    { id: 3, title: 'Digital Marketing (Meta & TikTok Ads)', description: 'Ad campaigns that convert — audience targeting, campaign setup, management and optimization across Meta and TikTok.', icon: 'megaphone', sort_order: 3 },
    { id: 4, title: 'Graphic Design with Canva', description: 'Scroll-stopping social media designs, ad creatives and marketing banners that match your brand.', icon: 'palette', sort_order: 4 },
  ],
  experience: [
    { id: 1, role: 'Web Developer', company: 'Appverse Technologies', period: 'Oct 2026 – Present', bullets: ['Building and maintaining full-stack web applications with modern JavaScript frameworks.', 'Developing REST APIs, database-driven features and admin dashboards.', 'Deploying production sites on Cloudflare with testing and performance checks.'], sort_order: 1 },
  ],
  education: [
    { id: 1, kind: 'education', title: 'Intermediate', institution: 'Govt. Higher Secondary School Jabbori', year: '2026', sort_order: 1 },
    { id: 2, kind: 'course', title: 'Python Programming', institution: 'DigiSkills', year: '', sort_order: 2 },
    { id: 3, kind: 'course', title: 'Web Development', institution: 'DigiSkills', year: '', sort_order: 3 },
    { id: 4, kind: 'course', title: 'Python Programming and AI Automation', institution: 'CS Technologies, Rawalpindi', year: '', sort_order: 4 },
  ],
  testimonials: [],
  settings: {},
};
