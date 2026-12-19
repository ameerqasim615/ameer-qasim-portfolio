import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Briefcase, GraduationCap, Award, CheckCircle2, Sparkles, Quote,
  ListChecks, Route, Wrench, Languages, Globe2,
} from 'lucide-react';
import type { SiteData } from '../lib/api';
import { ABOUT_LONG, PAGE_INTROS, SERVICE_DETAILS, SKILL_CATEGORY_INFO } from '../lib/content';
import { useSite, Reveal, Counter, Loading, tiltProps } from '../components/ui';
import { CAT_ICONS, SERVICE_ICONS, SocialLinks, PageHero, PageShell, CtaBand, ContactForm, InfoCards } from '../components/shared';

function useData() {
  const { data, loading } = useSite();
  return { data, loading };
}
function Gate({ data, loading, label }: { data: SiteData | null; loading: boolean; label: string }) {
  if (loading || !data) return <div className="pt-24"><Loading label={label} /></div>;
  return null;
}
const paras = (text: string) => text.split(/\n+/).map((t) => t.trim()).filter(Boolean);

/* ---------------- About ---------------- */
export function AboutPage() {
  const { data, loading } = useData();
  const gate = Gate({ data, loading, label: 'Loading about…' });
  if (gate) return gate;
  const d = data!;
  const p = d.profile;
  const aboutText = (p.about && p.about.length > 600 ? p.about : ABOUT_LONG);
  return (
    <PageShell>
      <PageHero eyebrow="About Me" title="Developer, automator," accent="marketer" sub={d.settings.about_intro || PAGE_INTROS.about} />
      <div className="mt-14 grid items-start gap-12 lg:grid-cols-[.85fr_1.15fr]">
        <Reveal>
          <div className="lg:sticky lg:top-32">
            <div className="ring-grad glass relative mx-auto max-w-md overflow-hidden rounded-[2rem]">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgba(139,92,246,.4),transparent_55%),radial-gradient(ellipse_at_90%_95%,rgba(34,211,238,.3),transparent_55%)]" aria-hidden />
              <img src={p.picture_url || '/ameer.webp'} alt={p.name} className="relative aspect-[4/4.2] w-full object-cover object-top" />
              <div className="glass-strong absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl px-5 py-3.5">
                <span className="min-w-0"><span className="block truncate font-display font-bold text-white">{p.name}</span><span className="block truncate text-xs text-slate-400">{p.roles.join(' · ')}</span></span>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-emerald-300"><span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" />{p.availability}</span>
              </div>
            </div>
            <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 text-center">
              {p.stats.map((st) => (
                <div key={st.label} className="glass rounded-2xl px-2 py-4">
                  <dd className="font-display text-2xl font-bold text-white"><Counter value={st.value} /></dd>
                  <dt className="mt-1 text-[11px] leading-tight text-slate-400">{st.label}</dt>
                </div>
              ))}
            </dl>
            <SocialLinks data={d} className="mx-auto mt-6 max-w-md justify-center" />
          </div>
        </Reveal>
        <div>
          <Reveal delay={100}>
            <div className="space-y-5 text-[15px] leading-relaxed text-slate-400 sm:text-base">
              {paras(aboutText).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </Reveal>
          <Reveal delay={160}>
            <h2 className="mt-12 font-display text-2xl font-bold text-white">What I bring to a project</h2>
            <ul className="hscroll hscroll-sm mt-5 grid gap-3 sm:grid-cols-2">
              {[
                'Complete products — frontend, API, database and admin dashboard',
                'Security first: hashed passwords, signed tokens, validated inputs',
                'AI automations with n8n, Gemini and ChatGPT that save real time',
                'Meta & TikTok ad campaigns with Canva creatives that convert',
                'Fully responsive, animated interfaces for mobile, tablet & desktop',
                'Tested before launch and deployed live on free Cloudflare hosting',
                'Admin dashboard so you manage everything without touching code',
                'Clear communication and honest timelines, start to finish',
              ].map((t) => (
                <li key={t} className="glass flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-sm text-slate-200">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-300" />{t}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={200}>
            <div className="hscroll mt-10 grid gap-4 sm:grid-cols-2">
              <div className="glass rounded-3xl p-6">
                <h3 className="flex items-center gap-2 font-display font-bold text-white"><Languages size={18} className="text-violet-300" /> Languages</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">Urdu (fluent) and English (intermediate) — comfortable working with clients in Pakistan and worldwide.</p>
              </div>
              <div className="glass rounded-3xl p-6">
                <h3 className="flex items-center gap-2 font-display font-bold text-white"><Globe2 size={18} className="text-cyan-300" /> Working worldwide</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{p.location}. Available on Fiverr, Upwork and LinkedIn, or directly through the contact page.</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/contact" className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white">Hire Me <ArrowRight size={15} /></Link>
              <Link to="/experience" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:border-violet-400/50">My Experience</Link>
              <Link to="/skills" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-400/50">My Skills</Link>
            </div>
          </Reveal>
        </div>
      </div>
      {d.testimonials.length > 0 && (
        <section className="mt-20">
          <Reveal><h2 className="font-display text-3xl font-bold text-white">Client <span className="grad-text">Testimonials</span></h2></Reveal>
          <div className="hscroll mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {d.testimonials.map((t, i) => (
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
        </section>
      )}
      <CtaBand data={d} />
    </PageShell>
  );
}

/* ---------------- Skills ---------------- */
export function SkillsPage() {
  const { data, loading } = useData();
  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const sk of data?.skills || []) { if (!map.has(sk.category)) map.set(sk.category, []); map.get(sk.category)!.push(sk.name); }
    return [...map.entries()];
  }, [data]);
  const gate = Gate({ data, loading, label: 'Loading skills…' });
  if (gate) return gate;
  const d = data!;
  const total = d.skills.length;
  return (
    <PageShell>
      <PageHero eyebrow="My Stack" title="Skills &" accent="Expertise" sub={d.settings.skills_intro || PAGE_INTROS.skills} />
      <Reveal delay={80}>
        <p className="mt-6 inline-flex flex-wrap items-center gap-2 text-sm text-slate-400">
          <span className="glass rounded-full px-4 py-2 font-semibold text-white">{total} skills</span>
          <span className="glass rounded-full px-4 py-2 font-semibold text-white">{groups.length} categories</span>
          <span className="glass rounded-full px-4 py-2 font-semibold text-emerald-300">{d.profile.availability}</span>
        </p>
      </Reveal>
      <div className="hscroll mt-12 space-y-6">
        {groups.map(([cat, names], i) => {
          const Icon = CAT_ICONS[cat] || Sparkles;
          const info = SKILL_CATEGORY_INFO[cat];
          const detail = d.settings[`skill_desc_${cat.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`] || info?.detail;
          return (
            <Reveal key={cat} delay={(i % 2) * 80}>
              <article {...tiltProps()} className="tilt glass rounded-[2rem] p-6 sm:p-9">
                <div className="grid gap-7 lg:grid-cols-[1fr_1.1fr]">
                  <div>
                    <div className="flex items-center gap-3.5">
                      <span className="grad-bg flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl p-3 text-white shadow-lg shadow-violet-600/40"><Icon size={24} /></span>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-white">{cat}</h2>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{names.length} skills</p>
                      </div>
                    </div>
                    {info?.blurb && <p className="mt-4 font-display text-base font-semibold grad-text">{info.blurb}</p>}
                    {detail && <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-[15px]">{detail}</p>}
                  </div>
                  <div className="flex content-start flex-wrap gap-2.5 lg:pt-2">
                    {names.map((name) => (
                      <span key={name} className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 transition hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-200">{name}</span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
      <CtaBand data={d} />
    </PageShell>
  );
}

/* ---------------- Services ---------------- */
export function ServicesPage() {
  const { data, loading } = useData();
  const gate = Gate({ data, loading, label: 'Loading services…' });
  if (gate) return gate;
  const d = data!;
  return (
    <PageShell>
      <PageHero eyebrow="What I Do" title="My" accent="Services" sub={d.settings.services_intro || PAGE_INTROS.services} />
      <div className="hscroll mt-14 space-y-8">
        {d.services.map((sv, i) => {
          const key = (sv.icon || '').toLowerCase();
          const Icon = SERVICE_ICONS[key] || Sparkles;
          const detail = SERVICE_DETAILS[key] || SERVICE_DETAILS.code;
          return (
            <Reveal key={sv.id} delay={(i % 2) * 80}>
              <article className="ring-grad glass overflow-hidden rounded-[2rem]">
                <div className="grid lg:grid-cols-[1.15fr_.85fr]">
                  <div className="p-6 sm:p-10">
                    <span className="grad-bg flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg shadow-violet-600/40"><Icon size={26} /></span>
                    <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">{sv.title}</h2>
                    <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
                      {paras(sv.description).map((para, j) => <p key={j}>{para}</p>)}
                    </div>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link to="/contact" className="btn-glow grad-bg inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white">Start this service <ArrowRight size={15} /></Link>
                      <Link to="/projects" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-400/50">See examples</Link>
                    </div>
                    <div className="mt-7 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400"><Wrench size={13} /> Tools</span>
                      {detail.tools.map((t) => <span key={t} className="rounded-full border border-violet-400/25 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-100">{t}</span>)}
                    </div>
                  </div>
                  <div className="border-t border-white/8 bg-white/[0.02] p-6 sm:p-10 lg:border-l lg:border-t-0">
                    <h3 className="flex items-center gap-2 font-display font-bold text-white"><ListChecks size={18} className="text-cyan-300" /> What you get</h3>
                    <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
                      {detail.deliverables.map((x) => (
                        <li key={x} className="flex gap-2.5"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-cyan-300" />{x}</li>
                      ))}
                    </ul>
                    <h3 className="mt-8 flex items-center gap-2 font-display font-bold text-white"><Route size={18} className="text-violet-300" /> How it works</h3>
                    <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-400">
                      {detail.process.map((x, j) => (
                        <li key={x} className="flex gap-3">
                          <span className="grad-bg flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white">{j + 1}</span>
                          <span>{x}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
      <CtaBand data={d} />
    </PageShell>
  );
}

/* ---------------- Experience ---------------- */
export function ExperiencePage() {
  const { data, loading } = useData();
  const gate = Gate({ data, loading, label: 'Loading experience…' });
  if (gate) return gate;
  const d = data!;
  const edu = d.education.filter((e) => e.kind !== 'course');
  const courses = d.education.filter((e) => e.kind === 'course');
  return (
    <PageShell>
      <PageHero eyebrow="Journey" title="Experience &" accent="Education" sub={d.settings.experience_intro || PAGE_INTROS.experience} />
      <div className="mt-14 grid items-start gap-14 lg:grid-cols-2">
        <section>
          <Reveal><h2 className="mb-8 flex items-center gap-2.5 font-display text-2xl font-bold text-white"><Briefcase className="text-violet-300" size={22} /> Work Experience</h2></Reveal>
          <div className="hscroll hscroll-timeline relative space-y-6 border-l border-white/10 pl-7">
            {d.experience.map((ex, i) => (
              <Reveal key={ex.id} delay={i * 90}>
                <article className="glass relative rounded-3xl p-6 sm:p-7">
                  <span className="grad-bg absolute -left-[37px] top-8 h-4 w-4 rounded-full border-4 border-[#05050a]" aria-hidden />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white">{ex.role}</h3>
                    <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-200">{ex.period}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold grad-text">{ex.company}</p>
                  {ex.bullets.length > 0 && (
                    <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-400">
                      {ex.bullets.map((b, j) => <li key={j} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />{b}</li>)}
                    </ul>
                  )}
                </article>
              </Reveal>
            ))}
            {!d.experience.length && <p className="text-sm text-slate-400">Experience will appear here soon.</p>}
          </div>
          <Reveal delay={120}>
            <div className="glass mt-8 rounded-3xl p-6 sm:p-7">
              <h3 className="font-display text-lg font-bold text-white">Independent portfolio work</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Alongside my role, I have independently designed, built, tested and deployed {d.projects.length} live projects —
                full-stack platforms with real databases, authentication, admin and user dashboards, search and filtering, and
                automated API tests — each published in its own GitHub repository and hosted free on Cloudflare. Explore them all
                on the <Link to="/projects" className="font-semibold text-cyan-300 hover:text-cyan-200">Projects page</Link>, where
                every project has its own detailed case-study page.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
                {d.profile.stats.map((st) => (
                  <div key={st.label} className="rounded-2xl border border-white/8 bg-white/[0.03] px-2 py-4">
                    <dd className="font-display text-2xl font-bold text-white"><Counter value={st.value} /></dd>
                    <dt className="mt-1 text-[11px] leading-tight text-slate-400">{st.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </section>
        <section>
          <Reveal><h2 className="mb-8 flex items-center gap-2.5 font-display text-2xl font-bold text-white"><GraduationCap className="text-cyan-300" size={23} /> Education</h2></Reveal>
          <div className="hscroll hscroll-timeline relative space-y-6 border-l border-white/10 pl-7">
            {edu.map((ed, i) => (
              <Reveal key={ed.id} delay={i * 80}>
                <article className="glass relative rounded-3xl p-6 sm:p-7">
                  <span className="absolute -left-[37px] top-8 h-4 w-4 rounded-full border-4 border-[#05050a] bg-cyan-400" aria-hidden />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white">{ed.title}</h3>
                    {ed.year && <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-[11px] font-semibold text-violet-200">{ed.year}</span>}
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-400"><GraduationCap size={15} className="text-cyan-300" />{ed.institution}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal><h2 className="mb-8 mt-14 flex items-center gap-2.5 font-display text-2xl font-bold text-white"><Award className="text-amber-300" size={22} /> Courses & Training</h2></Reveal>
          <div className="hscroll hscroll-timeline relative space-y-6 border-l border-white/10 pl-7">
            {courses.map((ed, i) => (
              <Reveal key={ed.id} delay={i * 80}>
                <article className="glass relative rounded-3xl p-6 sm:p-7">
                  <span className="absolute -left-[37px] top-8 h-4 w-4 rounded-full border-4 border-[#05050a] bg-amber-300" aria-hidden />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white">{ed.title}</h3>
                    {ed.year && <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-200">{ed.year}</span>}
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-400"><Award size={15} className="text-amber-300" />{ed.institution}</p>
                </article>
              </Reveal>
            ))}
            {!courses.length && <p className="text-sm text-slate-400">Courses will appear here soon.</p>}
          </div>
          <Reveal delay={140}>
            <div className="glass mt-8 rounded-3xl p-6 sm:p-7">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white"><Languages size={18} className="text-violet-300" /> Languages</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center justify-between gap-4"><span>Urdu</span><span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-200">Fluent</span></li>
                <li className="flex items-center justify-between gap-4"><span>English</span><span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-200">Intermediate</span></li>
              </ul>
            </div>
          </Reveal>
        </section>
      </div>
      <CtaBand data={d} />
    </PageShell>
  );
}

/* ---------------- Contact ---------------- */
export function ContactPage() {
  const { data, loading } = useData();
  const gate = Gate({ data, loading, label: 'Loading contact…' });
  if (gate) return gate;
  const d = data!;
  return (
    <PageShell>
      <PageHero eyebrow="Contact" title="Let's build" accent="something great" sub={d.settings.contact_sub || PAGE_INTROS.contact} />
      <div className="mt-14 grid items-start gap-10 lg:grid-cols-[.9fr_1.1fr]">
        <Reveal>
          <InfoCards data={d} />
          <div className="glass mt-4 rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-white">What happens next?</h2>
            <ol className="mt-4 space-y-3.5 text-sm leading-relaxed text-slate-400">
              {[
                'You send a message describing your project, goals and timeline.',
                'I reply — usually within a day — with questions and a clear plan.',
                'We agree on scope and price, then I design, build and test.',
                'Your project goes live, with an admin dashboard you control.',
              ].map((x, j) => (
                <li key={x} className="flex gap-3">
                  <span className="grad-bg flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white">{j + 1}</span>
                  <span>{x}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
        <Reveal delay={140}>
          <ContactForm />
        </Reveal>
      </div>
      <Reveal delay={120}>
        <section className="mt-14">
          <h2 className="text-center font-display text-2xl font-bold text-white">Or connect with me <span className="grad-text">directly</span></h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-slate-400">Tap a box to open my profile on that platform.</p>
          <SocialLinks data={d} size="lg" className="mt-7 justify-center" />
        </section>
      </Reveal>
    </PageShell>
  );
}
