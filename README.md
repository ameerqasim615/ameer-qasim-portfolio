# Ameer Qasim — Huge Portfolio

Full-stack portfolio: React frontend (`frontend/`), Hono Worker API (`worker/`),
Cloudflare D1 database (tables prefixed `aqpf_` in the existing `portfolio10-db`).
See `SPEC.md` for the API contract both sides follow.

## Backend (API)

Worker name: `ameer-qasim-api`. **Admin-only auth** — there is no register
endpoint and no user accounts. The single admin logs in with a username +
password (PBKDF2-SHA256 salted hash in `aqpf_admin`, HMAC JWT sessions).
`JWT_SECRET` is a Worker secret with no fallback in code (fail-closed).

### Layout

- `worker/src/index.ts` — full API (public + admin)
- `worker/wrangler.toml` — Worker config, D1 binding `DB` → `portfolio10-db`
- `migrations/0001_init.sql` — `aqpf_` tables
- `db/seed.sql` — profile, 45 skills, 15 projects, services, experience,
  education/courses, settings (testimonials intentionally empty)
- `scripts/seed-admin.mjs` — prints admin seed SQL (hash + salt only)
- `scripts/test-api.mjs` — automated API tests against a running worker

### Run locally

```bash
cd worker
npm install
cp .dev.vars.example .dev.vars   # set a local-only JWT_SECRET
npx wrangler d1 migrations apply portfolio10-db --local
npx wrangler d1 execute portfolio10-db --local --file=../db/seed.sql
ADMIN_USERNAME=ameerqasim115@gmail.com ADMIN_PASSWORD='...' \
  node ../scripts/seed-admin.mjs > /tmp/admin.sql
npx wrangler d1 execute portfolio10-db --local --file=/tmp/admin.sql
npm run dev                      # http://127.0.0.1:8787
npm run typecheck
```

Test it (in another terminal):

```bash
API_URL=http://127.0.0.1:8787 \
ADMIN_USERNAME=ameerqasim115@gmail.com ADMIN_PASSWORD='...' \
  node scripts/test-api.mjs
```

### Deploy (free tier)

```bash
cd worker
npx wrangler d1 migrations apply portfolio10-db --remote
npx wrangler d1 execute portfolio10-db --remote --file=../db/seed.sql
ADMIN_USERNAME=ameerqasim115@gmail.com ADMIN_PASSWORD='...' \
  node ../scripts/seed-admin.mjs > /tmp/admin.sql
npx wrangler d1 execute portfolio10-db --remote --file=/tmp/admin.sql
npx wrangler secret put JWT_SECRET
npm run deploy
```

The admin password is supplied only via the `ADMIN_PASSWORD` env var at seed
time — it is never written to any file in this repo (only its PBKDF2 hash and
salt reach the database).

### API summary

Public: `GET /api/health`, `GET /api/site`,
`GET /api/projects?search=&category=`, `GET /api/projects/:slug`,
`POST /api/contact`.

Auth: `POST /api/auth/login` → `{token, admin}`, `GET /api/auth/me`,
`POST /api/auth/change-password` (Bearer).

Admin (Bearer required, 401 otherwise): `GET /api/admin/stats`,
`PUT /api/admin/profile`, CRUD `POST/PUT/DELETE /api/admin/{skills,projects,services,experience,education,testimonials}[/:id]`
(plus `GET` list for each), `GET /api/admin/messages`,
`PATCH/DELETE /api/admin/messages/:id`, `PUT /api/admin/settings`.
JSON columns (`roles`, `stats`, `features`, `tech`, `bullets`) are returned as
parsed arrays; `settings` is returned as a `{key: value}` object.
