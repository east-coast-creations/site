# Setup Guide

Exact steps to take this repo from clone to production. Estimated time: ~45 minutes.

## Prerequisites

- Node.js 20+ and npm
- A GitHub account (repo + Pages hosting)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`brew install supabase/tap/supabase`)
- A Stripe account (test mode is fine to start)
- Optional: a [Resend](https://resend.com) account for lead email notifications (free tier)

---

## 1. Create the Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
   - Name: `east-coast-creations`
   - Region: `East US (North Virginia)` (closest to Palm Beach County)
   - Save the database password somewhere safe.
2. When it finishes provisioning, note two values from **Settings → API**:
   - **Project URL** — `https://<project-ref>.supabase.co`
   - **anon public key**
3. Configure Auth for magic links: **Authentication → URL Configuration**
   - **Site URL**: your production URL (e.g. `https://www.eastcoastcreations.com`)
   - **Redirect URLs**: add both
     - `https://<your-domain>/app/`
     - `http://localhost:3000/app/` (local dev)

## 2. Run migrations

```bash
supabase login
supabase link --project-ref <project-ref>   # from the dashboard URL
supabase db push                             # applies supabase/migrations/*
```

This creates all tables, enums, RLS policies, the `is_internal()` /
`is_admin()` helpers, and both storage buckets (`photos` public, `documents`
private).

## 3. Seed demo data

**First edit `supabase/seed.sql`** and change `owner@example.com` to the email
you'll log in with (this is the admin allowlist row). Then:

```bash
# Option A — psql (connection string from Settings -> Database)
psql "postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres" \
  -f supabase/seed.sql

# Option B — paste the contents of supabase/seed.sql into the SQL Editor
# in the Supabase dashboard and run it.
```

You now have three published design-concept portfolio projects, demo
properties/contacts/transactions/leads/payments, and your admin allowlist row.

## 4. Deploy edge functions and set secrets

```bash
supabase functions deploy create-checkout
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy notify-lead --no-verify-jwt
```

Set secrets (Stripe keys from [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)):

```bash
supabase secrets set \
  STRIPE_SECRET_KEY=sk_test_... \
  SITE_URL=https://www.eastcoastcreations.com \
  RESEND_API_KEY=re_...            \
  LEAD_NOTIFY_EMAIL=you@yourdomain.com
```

(`RESEND_API_KEY` / `LEAD_NOTIFY_EMAIL` are optional — without them the
contact form still saves leads, it just skips the email.)

## 5. Configure the Stripe webhook

1. Stripe Dashboard → **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://<project-ref>.supabase.co/functions/v1/stripe-webhook`
3. Select events:
   - `checkout.session.completed`
   - `checkout.session.expired`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.subscription.deleted`
   - `charge.refunded`
4. Copy the **signing secret** (`whsec_...`) and set it:

```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

Payment plans: `create-checkout` starts a monthly subscription; on
`checkout.session.completed` the webhook wraps it in a Stripe subscription
schedule with a fixed iteration count and `end_behavior: cancel`, so the plan
stops automatically after the agreed number of installments.

## 6. Local development

```bash
cd apps/web
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev          # http://localhost:3000
```

Log in at `/app/login` with the email you put in `app_users` — you'll get a
magic link. Anyone not on the allowlist can request a link but RLS denies all
data access.

## 7. GitHub repo + Pages deploy

1. Create a GitHub repo and push:

```bash
git init && git add -A && git commit -m "Initial commit"
git remote add origin git@github.com:<you>/east-coast-creations.git
git push -u origin main
```

2. Repo **Settings → Secrets and variables → Actions**:
   - **Secrets**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **Variables**: `NEXT_PUBLIC_SITE_URL` (e.g. `https://www.eastcoastcreations.com`),
     and `CUSTOM_DOMAIN` (e.g. `www.eastcoastcreations.com`) once DNS is ready.
     If you have **no** custom domain yet, instead set
     `NEXT_PUBLIC_BASE_PATH=/east-coast-creations` (your repo name) and leave
     `CUSTOM_DOMAIN` unset.
3. Repo **Settings → Pages** → Source: **GitHub Actions**.
4. Push to `main` (or run the workflow manually). The action builds the static
   export and deploys it, writing `CNAME` automatically when `CUSTOM_DOMAIN`
   is set.

## 8. Custom domain DNS

At your DNS provider:

| Type | Host | Value |
| --- | --- | --- |
| CNAME | `www` | `<your-github-username>.github.io` |
| A (apex, optional) | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |

Then in repo **Settings → Pages** enter the custom domain and enable
**Enforce HTTPS** (the cert takes a few minutes to issue). Finally, update the
Supabase Auth **Site URL / Redirect URLs** (step 1.3) and the `SITE_URL`
function secret to the custom domain.

## 9. Going live with Stripe

Swap the test keys for live ones and repeat step 5 with a live-mode webhook:

```bash
supabase secrets set STRIPE_SECRET_KEY=sk_live_... STRIPE_WEBHOOK_SECRET=whsec_live_...
```

---

## Verification checklist

- [ ] Public site loads; portfolio shows the three seeded design concepts with "Design Concept" badges
- [ ] Contact form saves a row in `leads` (check the internal app) and emails you (if Resend configured)
- [ ] Magic-link login works for your allowlisted email; a non-invited email sees "Not authorized"
- [ ] Photo upload compresses, uploads to Storage, and "Publish set" makes it visible on `/portfolio`
- [ ] "Create Payment Link" on a lead/property returns a Stripe URL; completing a test checkout flips the `payments` row to `succeeded`/`active`
