// Seed long-form content + social links into the live D1 database via the
// Cloudflare connector. Everything written here stays editable from the
// admin dashboard (Profile / Services / Experience / Settings).
import { execFileSync } from "node:child_process";

function execute(code) {
  const out = execFileSync("/opt/hatch/bin/cloudflare", ["execute", "--arguments-json", JSON.stringify({ code })], {
    encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
  });
  const parsed = JSON.parse(out);
  if (parsed.isError) throw new Error(JSON.stringify(parsed));
  const text = parsed.content?.[0]?.text ?? "";
  try { return JSON.parse(text); } catch { return text; }
}

const ABOUT = `I am Ameer Qasim, a Full Stack Web Developer based in Pakistan and working with clients worldwide. I design, build and deploy complete web products from the first idea to the live URL — modern, animated frontends, secure APIs, real databases, authentication, admin dashboards and full CRUD — and I back every build with automated tests before it goes live. My core stack is React.js, Next.js, TypeScript, Node.js, Express.js, PHP and Python, with MongoDB, MySQL and SQLite/D1 databases, REST APIs and fully responsive interface design.

What makes my profile different is the combination of skills around the code. Alongside full-stack development I build AI automations with n8n workflows and the Gemini API — AI chatbots, WhatsApp and email automation, and API integrations that connect the tools a business already uses and remove hours of manual work. I also run Meta (Facebook & Instagram) and TikTok advertising campaigns with audience targeting and ongoing optimization, and I design the ad creatives, social media posts and marketing banners for those campaigns in Canva. That means one person can build your product, automate your processes, and help you market it.

Since October 2026 I have been working as a Web Developer at Appverse Technologies, developing web solutions across frontend and backend technologies, building responsive interfaces for every screen size, and optimizing websites for performance and usability with modern web development practices. Alongside my job I have independently built and deployed 15 live projects — real-estate platforms, an e-commerce fashion store, a restaurant system, a SaaS project-management app, a medical clinic platform, a travel booking site, an LMS, a construction company site, agency and portfolio sites, plus tools and dashboards. Each one is a real working application with its own database, login system, admin and user dashboards, search and filtering, and sample data — all hosted on free Cloudflare tiers, verified with 592+ automated API tests, and published with its own GitHub repository.

My approach is simple: understand the goal, design a clean and premium interface, build the backend properly with security and validation from day one, test everything, deploy it live, and hand over an admin dashboard so the owner can manage every section without touching code. Whether you need a complete website, an AI automation that saves your team time, or an ad campaign that turns clicks into customers, I would love to hear about your project.`;

const SERVICES = [
  [1, `Complete web applications from database to deployment. I build premium, animated frontends with React, Next.js and TypeScript, secure REST APIs with Node.js/Express or Cloudflare Workers, and real databases (MongoDB, MySQL or SQLite/D1) with proper relationships and migrations.

Every application includes user registration and login, role-based admin and user dashboards, complete CRUD management, and search, filtering, sorting and pagination where your data needs it. Security is built in from day one: hashed passwords, signed session tokens, server-side validation and parameterized queries.

Your site is fully responsive for mobile, tablet and desktop, tested with automated API tests before launch, and deployed live on free Cloudflare hosting — with its own GitHub repository and an admin dashboard so you can manage every section without touching code.`],
  [2, `Workflow automation that saves hours every week. I design and build n8n workflows that connect your website, CRM, WhatsApp, email and spreadsheets into one hands-free system, so leads, orders and messages move automatically instead of being copy-pasted by hand.

Using the Gemini API, ChatGPT and careful prompt engineering, I create AI chatbots that answer customer questions 24/7, WhatsApp and email automation that replies instantly and follows up on its own, and API integrations that sync data between the tools you already use.

Every automation is tested with real sample data, documented clearly, and set up with logging so nothing fails silently. The result: faster replies, fewer mistakes, and processes that run themselves while you focus on growing the business.`],
  [3, `Meta (Facebook & Instagram) and TikTok ad campaigns built to convert, not just to collect impressions. I handle the full cycle: audience research and precise targeting, campaign structure, creative testing, budget allocation, and ongoing optimization based on real results.

Because I also design the ad creatives and build landing pages, your ad, your visuals and your website all speak the same language — which is exactly what turns clicks into leads, messages and sales.

You get clear reporting on reach, clicks, leads and cost per result, with winning ads scaled up and weak ones cut quickly, so your budget works harder every week.`],
  [4, `Scroll-stopping visuals designed in Canva. I create social media posts for Instagram, Facebook and TikTok, ad creatives for Meta and TikTok campaigns, and marketing banners for websites, promotions and events.

Every design follows a consistent brand style — your colors, fonts and layout system — so your pages and campaigns look professional and recognizable everywhere. Files are delivered ready to post, in the exact sizes each platform needs.

Combine this with my ad campaign service and your creatives, targeting and landing page are all designed together for maximum conversions.`],
];

const BULLETS = JSON.stringify([
  "Develop complete web solutions across frontend and backend technologies — from responsive user interfaces to APIs and databases.",
  "Build interfaces that adapt cleanly to mobile, tablet and desktop screen sizes, with attention to layout, spacing and usability.",
  "Optimize websites for performance and usability: fast loading, clean structure and smooth interactions.",
  "Apply modern web development practices — component-based architecture, version control with Git/GitHub, and tested, maintainable code.",
  "Work with React, Next.js, Node.js, Express and REST APIs, integrating third-party services where projects require them.",
]);

const SETTINGS = {
  fiverr_url: "https://www.fiverr.com/s/Dm5adBA",
  upwork_url: "https://www.upwork.com/freelancers/~0151eddc902ac5aabf?mp_source=share",
  whatsapp_number: "923482820260",
  about_intro: "Full Stack Developer, AI Automation Expert and Digital Marketer — one partner who can build your product, automate your processes and help you market it.",
  skills_intro: "Seven skill areas, one goal: complete digital products. From the first pixel to the database, from AI workflows to ad campaigns — here is everything I work with, explained in detail.",
  services_intro: "Four services that work together: build the product, automate the busywork, run the ads, and design the creatives. Pick one, or combine them into a complete growth system.",
  experience_intro: "My professional journey — current role, education and the courses that built my foundation in development, Python and AI automation.",
  contact_sub: "Have a project, an automation idea, or a campaign to run? Send a message with the form, or reach me directly on any of these platforms — I usually reply within a day.",
};

const statements = [
  ["UPDATE aqpf_profile SET about = ?, linkedin = ? WHERE id = 1", [ABOUT, "https://www.linkedin.com/in/ameer-qasim-67b64a423"]],
  ...SERVICES.map(([id, desc]) => ["UPDATE aqpf_services SET description = ? WHERE id = ?", [desc, id]]),
  ["UPDATE aqpf_experience SET bullets = ? WHERE id = 1", [BULLETS]],
  ["UPDATE aqpf_education SET institution = ? WHERE kind = 'education'", ["Govt. Higher Secondary School Jabbori"]],
  ...Object.entries(SETTINGS).map(([k, v]) => [
    "INSERT INTO aqpf_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [k, v],
  ]),
];

const info = execute(`async () => {
  const accounts = await cloudflare.request({ method: "GET", path: "/accounts" });
  const accountId = accounts.result[0].id;
  const list = await cloudflare.request({ method: "GET", path: \`/accounts/\${accountId}/d1/database\` });
  const db = list.result.find((d) => d.name === "portfolio10-db");
  if (!db) throw new Error("portfolio10-db not found");
  return { accountId, uuid: db.uuid };
}`);
console.log("db:", info.uuid);

for (const [sql, params] of statements) {
  const r = execute(`async () => {
    const res = await cloudflare.request({ method: "POST",
      path: \`/accounts/${info.accountId}/d1/database/${info.uuid}/query\`,
      body: { sql: ${JSON.stringify(sql)}, params: ${JSON.stringify(params)} } });
    return { success: res.success, changes: res.result?.[0]?.meta?.changes };
  }`);
  console.log(sql.slice(0, 60), JSON.stringify(r));
}
console.log("seed-content done");
