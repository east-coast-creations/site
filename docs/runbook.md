# Runbook

Day-to-day operational procedures. For first-time setup see [setup.md](setup.md).

## Deploying the site

Push to `main`. GitHub Actions builds the static export and deploys to Pages
(~2–3 minutes). Check **Actions** tab for failures; the build fails loudly if
TypeScript doesn't compile.

Roll back: `git revert <bad-commit> && git push` — the previous good build
redeploys.

## Inviting a team member

1. Internal app is allowlist-based. As an admin, run in the Supabase SQL editor:

```sql
insert into public.app_users (email, role, full_name)
values ('newperson@yourdomain.com', 'member', 'New Person');
```

2. They sign in at `/app/login` with that email (magic link). Roles: `admin`
   (can manage the allowlist) or `member`.

Revoke access: `delete from public.app_users where email = '...';` — RLS cuts
them off immediately, even with a live session.

## Publishing a project to the portfolio

1. `/app/photos` → choose (or first create) the project, tag room + stage,
   drag in photos or videos. Only **after** media ever appears on the public
   site — before/during stay internal for project records.
2. Click **Publish set to portfolio** — publishes every photo and the project.
3. Design renders are labeled **Design Concept** on the public site while the
   project's status is `design_concept`. When construction wraps, set the
   project's status to `completed` (SQL editor or Studio) and the badge flips.

## Taking a payment

1. Open the lead (Leads kanban → "Payment link") or property (detail page →
   "Create Payment Link").
2. Choose **deposit** (one-time) or **plan** (monthly, 2–24 installments),
   amount, description → **Create Stripe link** → copy and send.
3. The `payments` row starts `pending` and updates automatically via webhook:
   `succeeded` (deposit paid), `active` (plan billing), `succeeded` (plan
   finished), `failed`, `canceled`, or `refunded`.

Refunds happen in the Stripe Dashboard; the webhook records them.

## Monitoring & troubleshooting

| Symptom | Where to look |
| --- | --- |
| Contact form errors | Supabase → Logs → API; check RLS policy `public insert new leads` |
| No lead emails | Supabase → Edge Functions → notify-lead → Logs; verify `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL` |
| Payment stuck `pending` | Stripe Dashboard → Webhooks → recent deliveries (look for non-200s); Edge Functions → stripe-webhook → Logs |
| Login link never arrives | Supabase → Authentication → Logs. Free-tier email is rate-limited (~3/hour) — configure custom SMTP for production |
| Portfolio empty | Are the project AND photos `published = true`? Check anon access in an incognito window |
| Site 404s after deploy | If no custom domain, `NEXT_PUBLIC_BASE_PATH` must equal `/<repo-name>` |

## Backups

Supabase free tier keeps daily backups for 7 days. For belt-and-suspenders,
periodically export: `supabase db dump -f backup-$(date +%F).sql`.

## Adding East Coast Homes / Cars later

1. Add token values for the brand in `apps/web/src/app/globals.css`
   (`[data-brand="homes"]` already stubbed).
2. Create `apps/web/src/app/homes/` pages wrapped in
   `<div data-brand="homes">` (or a layout that sets the attribute).
3. Properties transferred to the rental arm already have the
   `transferred_to_homes` status; a future `rentals` table can FK to
   `properties` without schema changes.
