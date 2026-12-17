# Ameer Qasim Huge Portfolio — API Contract (both builders follow exactly)

Stack: React+TS+Vite+Tailwind v4+Lucide frontend; Hono Worker API; D1 tables prefixed aqpf_ in existing DB (portfolio10-db id 3d3fafde-05ac-41f2-8fe3-abca55a49cd6, binding DB). Worker name: ameer-qasim-api. Pages: ameer-qasim-portfolio.

AUTH: ONLY admin. No register endpoint, no user accounts. POST /api/auth/login {username,password} -> {token, admin:{username}}. PBKDF2-SHA256 salted hash in aqpf_admin (single row, seeded by script from env ADMIN_PASSWORD — plaintext never in files). JWT HMAC, secret binding JWT_SECRET fail-closed (throw if missing, NO fallback literal). GET /api/auth/me (Bearer). POST /api/auth/change-password {currentPassword,newPassword} (Bearer).

TABLES: aqpf_admin(id,username,password_hash,salt), aqpf_profile(id=1,name,roles JSON array text,tagline,about,picture_url,location,availability,email,linkedin,github,stats JSON [{value,label}],hero_badge,footer_text), aqpf_skills(id,name,category,sort_order), aqpf_projects(id,slug,title,category,short_desc,long_desc,features JSON array,tech JSON array,image_url,live_url,github_url,featured int,sort_order), aqpf_services(id,title,description,icon,sort_order), aqpf_experience(id,role,company,period,bullets JSON,sort_order), aqpf_education(id,kind education|course,title,institution,year,sort_order), aqpf_testimonials(id,name,role,quote,sort_order), aqpf_messages(id,name,email,subject,message,is_read int,created_at), aqpf_settings(key,value), aqpf_activity(id,action,created_at).

PUBLIC API:
GET /api/health -> {ok:true,service:"ameer-qasim-api"}
GET /api/site -> {profile, skills, projects, services, experience, education, testimonials, settings} (all sorted)
GET /api/projects?search=&category= -> {projects}
GET /api/projects/:slug -> {project}
POST /api/contact {name,email,subject,message} validated -> {ok:true,id}

ADMIN API (Bearer required, 401 otherwise):
GET /api/admin/stats -> {projects,skills,messages,unread,activity[]}
PUT /api/admin/profile (full profile object)
POST/PUT/DELETE /api/admin/skills[/:id]
POST/PUT/DELETE /api/admin/projects[/:id]
POST/PUT/DELETE /api/admin/services[/:id]
POST/PUT/DELETE /api/admin/experience[/:id]
POST/PUT/DELETE /api/admin/education[/:id]
POST/PUT/DELETE /api/admin/testimonials[/:id]
GET /api/admin/messages ; PATCH /api/admin/messages/:id {is_read} ; DELETE /api/admin/messages/:id
PUT /api/admin/settings {key:value,...}
Validation server-side, parameterized SQL, rate limit login+contact, security headers, CORS.

SEED: profile Ameer Qasim, roles [Full Stack Developer, AI Automation Expert, n8n Workflow Builder, Digital Marketer], tagline/about from resume summary, picture_url /ameer.png, location "Based in Pakistan · Working Worldwide", availability "Available for work", email ameerqasim115@gmail.com, linkedin https://linkedin.com/in/ameer-qasim-67b64a423, github https://github.com/ameerqasim615, stats [{15+,Live Projects},{592+,API Tests Passed},{15,GitHub Repositories}]. NO phone.
Skills categories: Frontend(HTML5,CSS3,JavaScript,TypeScript,React,Next.js,Tailwind CSS,Bootstrap,Responsive Design), Backend(Node.js,Express,PHP,Python,REST APIs,Cloudflare Workers,Hono), Databases(MongoDB,MySQL,SQLite / D1,Database Design,CRUD Operations), AI & Automation(n8n Workflows,Gemini API,ChatGPT,AI Prompt Engineering,AI Chatbots,WhatsApp Automation,Email Automation,API Integration), Digital Marketing(Meta Ads,TikTok Ads,Audience Targeting,Campaign Management,Campaign Optimization), Graphic Design(Canva,Social Media Designs,Ad Creatives,Marketing Banners), Tools(Git,GitHub,VS Code,Docker,Postman,Figma,Cloudflare).
Experience: Web Developer, Appverse Technologies, Oct 2026 – Present, bullets from resume.
Education: Intermediate, Govt. Higher Secondary School Jabbori, 2026. Courses: Python Programming/DigiSkills; Web Development/DigiSkills; Python Programming and AI Automation/CS Technologies, Rawalpindi.
Services: Full-Stack Web Development; AI Automation with n8n; Digital Marketing (Meta & TikTok Ads); Graphic Design with Canva.
Projects 15 (featured=first 6): data from reports in ~/workspace/your_files/portfolio-10/*.html + READMEs. Live/GitHub:
1 Keyhaven Estates Real Estate https://keyhaven-estates.pages.dev https://github.com/ameerqasim615/keyhaven-estates-real-estate img /projects/01.jpg
2 Amplivo Digital Marketing https://amplivo-agency.pages.dev .../amplivo-digital-marketing-agency /projects/02.jpg
3 ATELIER NOIR E-Commerce https://atelier-noir-store.pages.dev .../atelier-noir-ecommerce-fashion-store /projects/03.jpg
4 Saffron Ember Restaurant https://saffron-ember-aiy.pages.dev .../saffron-ember-restaurant /projects/04.jpg
5 PlanForge SaaS https://planforge-pm.pages.dev .../planforge-saas-project-management /projects/05.jpg
6 ShifaCare Clinic Healthcare https://shifacare-clinic.pages.dev .../shifacare-medical-clinic /projects/06.jpg
7 Solara Journeys Travel https://solara-journeys.pages.dev .../solara-journeys-travel-booking /projects/07.jpg
8 LearnLoop Academy LMS https://learnloop-academy.pages.dev .../learnloop-academy-lms /projects/08.jpg
9 IronForge Builders Construction https://ironforge-builders.pages.dev .../ironforge-builders-construction /projects/09.jpg
10 Alex Carter Portfolio (Demo) Portfolio https://alex-carter-portfolio-dzo.pages.dev .../alex-carter-creative-portfolio /projects/10.jpg
11 CyberShield Landing Page https://cybershield-landing.pages.dev .../CyberShield /projects/cybershield.png
12 Estate Gold Real Estate https://estate-gold.pages.dev .../estate-gold img /projects/01.jpg (no shot; use gradient-safe reuse? better empty image_url and frontend gradient fallback)
13 TokenStudio Design System https://css-token-component-set.pages.dev .../css-token-component-set /projects/tokenstudio.png
14 SecurePass Generator Tool https://securepass-generator-b1h.pages.dev .../SecurePass-Generator /projects/securepass.png
15 Nexa SaaS Dashboard Dashboard https://nexa-saas-dashboard.pages.dev .../nexa-saas-dashboard /projects/nexa.png
Testimonials: seed EMPTY (no invented).
Settings: hero_heading etc section headings, footer_text.

FRONTEND routes: / (one-page sections hero/about/skills/experience/projects/services/contact), /projects (all+filter+search), /projects/:slug detail, /login (admin only, no demo creds), /admin/* protected (dashboard, profile, skills, projects, services, experience, education, testimonials, messages, settings, change password). VITE_API_URL env. Assets: public/ameer.png (from ~/workspace/user/media_library/image/Confident_Young_Man_Cutout.png optimized), public/projects/* (from ~/workspace/your_files/portfolio-10/shots/*.jpg + shots-old/*.png).
