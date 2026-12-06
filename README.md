# VERITAS IMPERIUM — Website

> Integrity. Intelligence. Authority. *Where Integrity Meets Innovation.*

Corporate website for Veritas Imperium, built with **Next.js 16** and **Payload CMS 3** in one codebase. Payload provides the admin panel and the database. Next.js renders the public site.

## Project structure

```
veritas-imperium/
├── src/
│   ├── backend/                 ← BACKEND: Payload CMS (see src/backend/README.md)
│   │   ├── payload.config.ts    ← main backend config
│   │   ├── collections/         ← Services, Packages, Projects, Inquiries, Media, Users
│   │   ├── globals/             ← Site Settings
│   │   ├── access/              ← permission rules
│   │   ├── seed/                ← starter content (your catalogue and pricing)
│   │   ├── migrations/          ← production database structure
│   │   ├── admin/               ← admin panel branding
│   │   └── payload-types.ts     ← generated types
│   │
│   ├── frontend/                ← FRONTEND: components and data (see src/frontend/README.md)
│   │   ├── components/site/     ← header, footer, cards, sections, demos, interactions
│   │   ├── components/three/    ← 3D scenes (Three.js)
│   │   └── lib/                 ← reads content from the backend; formatting helpers
│   │
│   └── app/                     ← ROUTES (Next.js requires them here)
│       ├── (frontend)/          ← the 5 website pages, layout and styles
│       ├── (payload)/           ← backend routes: /admin, /api, /api/graphql
│       ├── healthz/             ← GET /healthz health check
│       ├── sitemap.ts
│       └── robots.ts
│
├── .github/
│   ├── workflows/ci.yml         ← CI: lint, typecheck, build, smoke test
│   ├── workflows/release.yml    ← build → push to GHCR → GitOps promote
│   └── dependabot.yml           ← weekly dependency updates
├── deploy/
│   ├── komodo/                  ← GitOps: production stack, backups, setup guide
│   ├── nginx.conf               ← HTTPS for the website
│   └── nginx-komodo.conf        ← HTTPS for the Komodo dashboard and webhook
├── docker/entrypoint.sh         ← snapshots the database before every start
├── Dockerfile                   ← production image (non-root, health check)
├── docker-compose.yml           ← run the image locally
├── public/                      ← favicon
├── .env.example                 ← settings template
└── package.json
```

The backend and frontend run as one app: Payload 3 is built to run inside the same Next.js server as the website. You deploy one server, and the website reads content directly from the backend.

## Pages

| Route | Purpose |
|---|---|
| `/` | Home: hero, three principles, both departments, combined packages, method, featured projects |
| `/infrastructure` | Department 01: services, pricing, security baseline, FAQ |
| `/ai-automation` | Department 02: services, pricing, responsible-AI principles, FAQ |
| `/projects` | Portfolio with department filter |
| `/projects/[slug]` | Case study: challenge, approach, outcome |
| `/contact` | Inquiry form with live package estimate |
| `/admin` | Payload admin panel |

## What you manage in `/admin`

- **Services**: the 12 services, grouped by department, with deliverables and icons
- **Packages**: introductory and standard prices, billing type, features, and a "Recommended" flag
- **Projects**: case studies. The **Sample** checkbox shows a "Sample engagement" badge. Keep it ticked until a project is real client work.
- **Inquiries**: contact form submissions, with status tracking (New, Contacted, Proposal sent, Won, Closed)
- **Media**: image uploads (resized automatically)
- **Site Settings**: company name, tagline, email, phone, socials, availability line, pricing notes

The page text is in the page files under `src/app/(frontend)/`. Catalogue data is in the CMS.

## Run it locally

Requires Node.js 22.23+ (or 24.22+).

```bash
cp .env.example .env          # then set PAYLOAD_SECRET (openssl rand -hex 32)
npm install
npm run dev                   # http://localhost:3000
```

1. The first time the app starts, the SQLite database is created. The starter services, packages and sample projects load automatically.
2. Open http://localhost:3000/admin and create your first admin user.

## Deployment: CI/CD with GitHub Actions, GHCR and Komodo

Production deployments are fully automated and Git-driven:

```
push to main → CI (lint · typecheck · build · smoke test)
             → Docker image pushed to GitHub Container Registry (ghcr.io)
             → new image tag committed to deploy/komodo/compose.yaml
             → Komodo (on your VPS) sees the commit and redeploys
```

- **Roll back** by reverting the `deploy: promote` commit.
- **Database snapshots** are taken before every start, and nightly backups are kept for 14 days.
- **Dependabot** opens weekly pull requests to keep dependencies current.

**Full step-by-step setup:** [`deploy/komodo/README.md`](deploy/komodo/README.md).

### Other ways to run it

**Locally with Docker:**

```bash
cp .env.example .env        # set PAYLOAD_SECRET
docker compose up -d --build
```

**Without Docker:** the production server changes its working directory when it starts, so use absolute paths. Keep the production database separate from the one `npm run dev` uses.

```bash
npm ci && npm run build
DATABASE_URL=file:/var/lib/veritas/production.db MEDIA_DIR=/var/lib/veritas/media npm run start
```

> **Important:** never point production at a database that `npm run dev` has used. Dev mode syncs the schema directly, production applies migrations, and mixing the two makes Payload stop and wait for a confirmation prompt.

## Changing the data model

After editing anything in `src/backend/collections` or `src/backend/globals`:

```bash
npm run generate:types                 # refresh TypeScript types
npx payload migrate:create my-change   # create a migration for production
```

To switch to PostgreSQL later:

1. Replace `@payloadcms/db-sqlite` with `@payloadcms/db-postgres`.
2. Swap the adapter in `src/backend/payload.config.ts`.
3. Regenerate the migrations.

## Email notifications

Set the `SMTP_*` variables in `.env` to get an email for every new inquiry. This works with any SMTP provider, for example Google Workspace, Zoho, Postmark or Amazon SES. Without SMTP configured, inquiries are still saved in the admin panel.

## Immersive layer

- **3D scenes (Three.js, real-time WebGL)**
  - Home: the "Imperial Core", a faceted gold core with fresnel lighting inside a particle sphere and constellation network, orbited by a steel ring (Department 01) and a violet ring (Department 02)
  - Infrastructure: a floating server rack with blinking status LEDs, data packets running along cables, and a blueprint floor grid
  - AI & Automation: a 3D neural network with signals pulsing from layer to layer, and nodes that light up as they fire
  - All scenes respond to the mouse and scrolling, and run at reduced cost on phones
  - They pause when off-screen or in a background tab, and three.js loads separately so it doesn't slow the first page load
  - Visitors without WebGL, or with reduced motion turned on, see the static seal instead
- **Intro:** the VI monogram draws itself, then lifts away. It plays once per browser session.
- **Smooth scrolling (Lenis)** and a gold progress bar at the top of the page
- **Cursor and card effects:** a soft gold glow follows the cursor, and cards light up where the cursor is
- **Motion:** 3D tilt on the department panels and project cards, and gold buttons that pull slightly towards the cursor
- **Hero animation:** the headline lines slide up into place, and floating labels mark each department in the 3D scene
- **Scroll effects:** the numbers in the hero count up, and the Method timeline fills in as you scroll
- **Demo sections:** "In action" on each department page, with a floating animated terminal or chat assistant

Everything above is switched off for visitors who have reduced motion turned on.

## Built in

- **Security:** security headers, admin login lockout, a honeypot and per-IP rate limiting on the contact form, and package prices re-checked on the server
- **SEO:** per-page metadata, Open Graph tags, JSON-LD organisation data, `sitemap.xml` and `robots.txt`
- **Accessibility:** skip link, keyboard focus styles, ARIA labels, and support for reduced-motion settings
- **Responsive design:** a mobile menu and fluid type and layout
