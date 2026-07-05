# Environment Variable Reference

## Frontend (`apps/web`) — public, baked into the static build

Set locally in `apps/web/.env.local`; in CI as GitHub Actions **secrets/variables**.
All are `NEXT_PUBLIC_*` and therefore visible in the shipped JavaScript —
never put secrets here.

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | `https://abcd1234.supabase.co` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | `eyJhbGciOi...` | Public anon key (safe to expose; RLS is the boundary) |
| `NEXT_PUBLIC_SITE_URL` | Yes (prod) | `https://www.eastcoastcreations.com` | Canonical URL for SEO metadata, sitemap, JSON-LD |
| `NEXT_PUBLIC_BASE_PATH` | Only without custom domain | `/east-coast-creations` | Sub-path when served from `username.github.io/<repo>` |

## GitHub Actions variables (not env vars in the app)

| Variable | Required | Purpose |
| --- | --- | --- |
| `CUSTOM_DOMAIN` | When using a domain | Written to `out/CNAME` at deploy time |

## Supabase Edge Function secrets

Set with `supabase secrets set KEY=value`. Never committed, never in the frontend.

| Secret | Required | Used by | Purpose |
| --- | --- | --- | --- |
| `STRIPE_SECRET_KEY` | Yes | create-checkout, stripe-webhook | Stripe API key (`sk_test_` / `sk_live_`) |
| `STRIPE_WEBHOOK_SECRET` | Yes | stripe-webhook | Webhook signature verification (`whsec_...`) |
| `SITE_URL` | Yes | create-checkout | Success/cancel redirect base for Checkout |
| `RESEND_API_KEY` | Optional | notify-lead | Resend API key for lead notification emails |
| `LEAD_NOTIFY_EMAIL` | Optional | notify-lead | Recipient for new-lead notifications |
| `LEAD_FROM_EMAIL` | Optional | notify-lead | Verified sender (defaults to `onboarding@resend.dev`) |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected into edge
functions automatically by the platform — do not set them manually, and never
copy the service-role key anywhere else.
