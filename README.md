# East Coast Creations — Monorepo

Luxury home renovation & flips in Palm Beach County, Florida.

The parent brand has three lines, structured so each can be added as a section later
without a rewrite:

| Brand | Route namespace | Status |
| --- | --- | --- |
| **East Coast Creations** (renovation & flips) | `/` (root) | Built |
| **East Coast Homes** (rentals) | `/homes` (reserved) | Placeholder tokens ready |
| **East Coast Cars** (auto wholesale) | `/cars` (reserved) | Placeholder tokens ready |

Brand theming is driven by CSS custom properties scoped under a `data-brand`
attribute (see `apps/web/src/app/globals.css`), so future sections only need new
token values and pages — no restyle of shared components.

## Repo layout

```
/apps/web            Next.js 14 static-export site + internal app
/supabase            migrations, RLS policies, edge functions, seed script
/.github/workflows   deploy.yml — builds static export, deploys to GitHub Pages
/docs                setup guide, env var reference, runbook
```

## Stack

- **Frontend** — Next.js 14 (`output: "export"`, no SSR, no API routes), Tailwind CSS,
  TypeScript strict, Zod validation.
- **Backend** — Supabase free tier: Auth (magic link), Postgres + RLS, Storage,
  Edge Functions (Deno) for anything requiring secrets.
- **Payments** — Stripe Checkout (deposits) and subscription payment plans with a
  fixed iteration count. Card data never touches this codebase; the Stripe secret
  key lives only in Supabase Edge Function secrets.
- **Hosting** — GitHub Pages via GitHub Actions, custom-domain (CNAME) support.

## Quick start (local dev)

```bash
# 1. Frontend
cd apps/web
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm install
npm run dev

# 2. Backend (requires Supabase CLI + Docker, or use a hosted project)
supabase start               # local stack, OR link a hosted project:
supabase link --project-ref <ref>
supabase db push             # run migrations
psql "$DATABASE_URL" -f supabase/seed.sql   # demo data
```

Full instructions, including hosted-project setup, edge function secrets, Stripe
configuration, and GitHub Pages DNS: see [`docs/setup.md`](docs/setup.md).
Operational procedures: [`docs/runbook.md`](docs/runbook.md).

## Environments / secrets at a glance

| Where | Keys |
| --- | --- |
| GitHub Actions (repo secrets/vars) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, optional `CUSTOM_DOMAIN`, optional `NEXT_PUBLIC_BASE_PATH` |
| Supabase Edge Function secrets | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL` |
| Never in this repo | Stripe secret key, service-role key, any card data |

See [`docs/env-reference.md`](docs/env-reference.md) for details.
