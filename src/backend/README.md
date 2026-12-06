# Backend: Payload CMS

Everything that powers the admin panel, the database and the API lives in this folder.

| Path | What it does |
|---|---|
| `payload.config.ts` | Main backend config: database, email, admin branding, migrations, starter content |
| `payload-types.ts` | TypeScript types generated from the data model. Run `npm run generate:types` after changing collections. |
| `collections/Services.ts` | The 12 services, each assigned to Department 01 or 02 |
| `collections/Packages.ts` | Pricing packages: introductory and standard price, billing type, features |
| `collections/Projects.ts` | Portfolio and case studies, with the "Sample engagement" flag |
| `collections/Inquiries.ts` | Contact-form submissions, plus the email alert sent on each new one |
| `collections/Media.ts` | Image uploads, resized automatically |
| `collections/Users.ts` | Admin accounts, locked after 5 failed logins |
| `collections/fields.ts` | Shared fields: automatic slugs, ordering, department options |
| `globals/SiteSettings.ts` | Company name, tagline, contact details, socials, pricing notes |
| `access/index.ts` | Permission rules: public read access, admin-only editing |
| `seed/` | Starter content (`data.ts`), loaded automatically into an empty database. Run manually with `npm run seed`. |
| `migrations/` | Database structure for production, applied automatically when the server starts |
| `admin/Logo.tsx` | Veritas Imperium logo and icon in the admin panel |

## Endpoints

The URLs these files serve are defined in `src/app/(payload)/`, because Next.js requires every route to live under `src/app`.

- `/admin`: the admin panel
- `/api/<collection>`: the REST API, for example `/api/services`, `/api/packages`, `/api/projects`
- `/api/globals/site-settings`: site settings
- `/api/graphql`: the GraphQL API

## Adding or changing a field

1. Edit the collection file in `collections/`.
2. Run `npm run generate:types`.
3. Create a migration for production: `npx payload migrate:create describe-the-change`.
