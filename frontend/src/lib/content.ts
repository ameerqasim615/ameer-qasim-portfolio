/* Long-form page content defaults.
   Every value here can be overridden from the admin dashboard:
   - profile.about / services.description / experience.bullets live in the DB
   - the rest are site settings keys (Admin → Settings), seeded in the DB.
   These constants are only fallbacks so pages are never blank. */

export const SOCIAL_DEFAULTS = {
  fiverr: 'https://www.fiverr.com/s/Dm5adBA',
  upwork: 'https://www.upwork.com/freelancers/~0151eddc902ac5aabf?mp_source=share',
  linkedin: 'https://www.linkedin.com/in/ameer-qasim-67b64a423',
  github: 'https://github.com/ameerqasim615',
};

export const ABOUT_LONG = `I am Ameer Qasim, a Full Stack Web Developer based in Pakistan and working with clients worldwide. I design, build and deploy complete web products from the first idea to the live URL — modern, animated frontends, secure APIs, real databases, authentication, admin dashboards and full CRUD — and I back every build with automated tests before it goes live. My core stack is React.js, Next.js, TypeScript, Node.js, Express.js, PHP and Python, with MongoDB, MySQL and SQLite/D1 databases, REST APIs and fully responsive interface design.

What makes my profile different is the combination of skills around the code. Alongside full-stack development I build AI automations with n8n workflows and the Gemini API — AI chatbots, WhatsApp and email automation, and API integrations that connect the tools a business already uses and remove hours of manual work. I also run Meta (Facebook & Instagram) and TikTok advertising campaigns with audience targeting and ongoing optimization, and I design the ad creatives, social media posts and marketing banners for those campaigns in Canva. That means one person can build your product, automate your processes, and help you market it.

Since October 2026 I have been working as a Web Developer at Appverse Technologies, developing web solutions across frontend and backend technologies, building responsive interfaces for every screen size, and optimizing websites for performance and usability with modern web development practices. Alongside my job I have independently built and deployed 15 live projects — real-estate platforms, an e-commerce fashion store, a restaurant system, a SaaS project-management app, a medical clinic platform, a travel booking site, an LMS, a construction company site, agency and portfolio sites, plus tools and dashboards. Each one is a real working application with its own database, login system, admin and user dashboards, search and filtering, and sample data — all hosted on free Cloudflare tiers, verified with 592+ automated API tests, and published with its own GitHub repository.

My approach is simple: understand the goal, design a clean and premium interface, build the backend properly with security and validation from day one, test everything, deploy it live, and hand over an admin dashboard so the owner can manage every section without touching code. Whether you need a complete website, an AI automation that saves your team time, or an ad campaign that turns clicks into customers, I would love to hear about your project.`;

export const SKILL_CATEGORY_INFO: Record<string, { blurb: string; detail: string }> = {
  Frontend: {
    blurb: 'Interfaces that feel fast, premium and alive on every screen.',
    detail:
      'I build responsive, animated user interfaces with HTML5, CSS3 and modern JavaScript (ES6+), and production apps with React, Next.js and TypeScript. Tailwind CSS and Bootstrap help me ship consistent design systems quickly, while careful attention to layout, spacing, typography and motion makes every page feel premium. Every interface I deliver is tested on mobile, tablet and desktop so nothing breaks, overflows or hides on smaller screens.',
  },
  Backend: {
    blurb: 'Secure APIs and business logic that power real products.',
    detail:
      'On the server side I work with Node.js and Express, PHP and Python, and I design clean REST APIs with proper validation, authentication, role-based authorization and error handling. I also build edge APIs with Cloudflare Workers and the Hono framework, which run globally on free tiers with very low latency. Security is built in from the start: hashed passwords, signed tokens, parameterized database queries and server-side checks on every request.',
  },
  Databases: {
    blurb: 'Real data models, relationships and reliable CRUD.',
    detail:
      'I design relational and document databases with MongoDB, MySQL and SQLite/Cloudflare D1 — tables, relationships, foreign keys, indexes and migrations. Every application I ship stores its real data in a database (never fake or hard-coded responses), with complete create, read, update and delete flows, search, filtering, sorting and pagination handled on the server.',
  },
  'AI & Automation': {
    blurb: 'n8n workflows and AI integrations that save hours every week.',
    detail:
      'I build intelligent automations with n8n workflows that connect your website, CRM, WhatsApp, email and spreadsheets into one hands-free system. Using the Gemini API, ChatGPT and careful prompt engineering, I create AI chatbots that answer customers, WhatsApp and email automation that follows up automatically, and API integrations that move data between tools without manual copy-paste. The goal is always the same: fewer repetitive tasks, faster replies, and processes that run themselves.',
  },
  'Digital Marketing': {
    blurb: 'Meta and TikTok ad campaigns built to convert.',
    detail:
      'I plan, launch and manage advertising campaigns on Meta (Facebook & Instagram) and TikTok. That includes audience research and targeting, campaign structure, creative testing, budget allocation and ongoing optimization based on results — so ad spend turns into leads, messages and sales instead of just impressions.',
  },
  'Graphic Design': {
    blurb: 'Scroll-stopping creatives designed in Canva.',
    detail:
      'Great ads need great visuals. I design social media posts, ad creatives and marketing banners in Canva that match your brand colors and message. Because I also build the websites and run the campaigns, the design, the landing page and the ad all speak the same language — which is exactly what makes people click and convert.',
  },
  Tools: {
    blurb: 'A professional workflow from code to cloud.',
    detail:
      'My everyday toolkit includes Git and GitHub for version control (every project gets its own repository), VS Code for development, Docker for consistent environments, Postman for API testing, Figma for design, and Cloudflare for free, fast, global hosting of frontends, APIs and databases. This workflow lets me take a project from idea to a live, tested product quickly and safely.',
  },
};

export interface ServiceDetail { deliverables: string[]; process: string[]; tools: string[] }
export const SERVICE_DETAILS: Record<string, ServiceDetail> = {
  code: {
    deliverables: [
      'Complete website or web application — frontend, backend API and real database',
      'User registration/login, admin dashboard and full CRUD management',
      'Search, filters, sorting and pagination where your data needs it',
      'Fully responsive design for mobile, tablet and desktop, with animations',
      'Deployed live on free Cloudflare hosting with your own GitHub repository',
      'Automated API tests so you know everything works before launch',
    ],
    process: [
      'Discovery — we discuss your goal, pages, features and timeline',
      'Design — premium UI/UX in your brand style, reviewed by you',
      'Development — frontend, API, database, auth and admin panel',
      'Testing — automated tests plus mobile/tablet/desktop checks',
      'Launch — deployed live, with an admin dashboard you control',
    ],
    tools: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'Cloudflare Workers', 'D1 / MySQL / MongoDB', 'Tailwind CSS'],
  },
  workflow: {
    deliverables: [
      'n8n workflows connecting your website, WhatsApp, email and tools',
      'AI chatbots powered by Gemini / ChatGPT that answer customers 24/7',
      'WhatsApp and email automation — instant replies and follow-ups',
      'API integrations that sync leads, orders and data automatically',
      'Documented, tested automations you can monitor and extend',
    ],
    process: [
      'Audit — we map the manual tasks eating your team\'s time',
      'Design — the workflow is planned step by step with triggers and actions',
      'Build — n8n nodes, AI prompts and API connections are set up',
      'Test — every path is tested with real sample data',
      'Launch & monitor — go live with logs so nothing fails silently',
    ],
    tools: ['n8n', 'Gemini API', 'ChatGPT', 'WhatsApp API', 'REST APIs', 'Webhooks', 'Google Sheets', 'Email / SMTP'],
  },
  megaphone: {
    deliverables: [
      'Meta (Facebook & Instagram) and TikTok ad campaign setup',
      'Audience research and precise targeting for your ideal customer',
      'Ad creatives designed to stop the scroll (see Graphic Design)',
      'Campaign management and optimization based on real results',
      'Clear reporting on reach, clicks, leads and cost per result',
    ],
    process: [
      'Research — your product, competitors and target audience',
      'Setup — accounts, pixels/events, audiences and campaign structure',
      'Creative — ad copy and visuals tested in multiple variations',
      'Launch — campaigns go live with a controlled test budget',
      'Optimize — winners are scaled, losers are cut, results improve weekly',
    ],
    tools: ['Meta Ads Manager', 'TikTok Ads Manager', 'Audience Targeting', 'Canva', 'Analytics'],
  },
  palette: {
    deliverables: [
      'Social media post designs for Instagram, Facebook and TikTok',
      'Ad creatives for Meta and TikTok campaigns',
      'Marketing banners for websites, promotions and events',
      'Consistent brand style — colors, fonts and layout system',
      'Ready-to-post files in the sizes each platform needs',
    ],
    process: [
      'Brief — your brand, message and where the design will run',
      'Concepts — first design directions in your style',
      'Refine — feedback rounds until it feels exactly right',
      'Deliver — final files in every size you need',
    ],
    tools: ['Canva', 'Brand Kits', 'Social Media Templates'],
  },
};

export const PAGE_INTROS = {
  about:
    'Full Stack Developer, AI Automation Expert and Digital Marketer — one partner who can build your product, automate your processes and help you market it.',
  skills:
    'Seven skill areas, one goal: complete digital products. From the first pixel to the database, from AI workflows to ad campaigns — here is everything I work with, explained in detail.',
  services:
    'Four services that work together: build the product, automate the busywork, run the ads, and design the creatives. Pick one, or combine them into a complete growth system.',
  experience:
    'My professional journey — current role, education and the courses that built my foundation in development, Python and AI automation.',
  contact:
    'Have a project, an automation idea, or a campaign to run? Send a message with the form, or reach me directly on any of these platforms — I usually reply within a day.',
};
