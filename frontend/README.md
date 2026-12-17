# Ameer Qasim — Huge Portfolio (Frontend)

React + TypeScript + Vite + Tailwind CSS v4 + Lucide + react-router.

## Run locally
```bash
npm install
npm run dev        # http://127.0.0.1:5173
```
The API base URL comes from `VITE_API_URL` (see `.env.example`); it defaults to
`http://127.0.0.1:8787` (the local Hono Worker). If the API is unreachable, public
pages gracefully fall back to bundled seed content and show a notice; contact/admin
actions report the error via toast.

## Build / deploy (Cloudflare Pages)
```bash
VITE_API_URL=https://ameer-qasim-api.<subdomain>.workers.dev npm run build
# deploy the dist/ folder; public/_redirects handles SPA routing
```

## Routes
- `/` one-page portfolio (hero, about, skills, experience, featured projects, services, testimonials if any, contact)
- `/projects` all projects with search + category filter (uses `GET /api/projects?search=&category=`)
- `/projects/:slug` project detail
- `/login` admin-only login (no demo credentials, no registration)
- `/admin/*` protected dashboard: profile, skills, projects, services, experience,
  education, testimonials, messages, settings, change password. JWT in `localStorage` (`aqpf_token`).
