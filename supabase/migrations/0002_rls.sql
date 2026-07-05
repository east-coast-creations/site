-- ============================================================================
-- 0002_rls.sql — Row Level Security
--
-- Model:
--   * Internal users = rows in app_users (invited by email; admin adds rows).
--     Magic-link auth lets anyone request a login email, but RLS denies all
--     CRM access unless their email is on the allowlist.
--   * The public (anon) can only read published portfolio rows and insert
--     new leads from the contact form.
--   * The stripe-webhook edge function uses the service-role key, which
--     bypasses RLS by design.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create or replace function public.is_internal()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_users
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_users
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere
-- ---------------------------------------------------------------------------
alter table public.app_users         enable row level security;
alter table public.projects          enable row level security;
alter table public.photos            enable row level security;
alter table public.properties        enable row level security;
alter table public.transactions      enable row level security;
alter table public.contacts          enable row level security;
alter table public.property_contacts enable row level security;
alter table public.documents         enable row level security;
alter table public.leads             enable row level security;
alter table public.payments          enable row level security;

-- ---------------------------------------------------------------------------
-- app_users: internal can read the team list; only admins manage it
-- ---------------------------------------------------------------------------
create policy "internal read app_users"
  on public.app_users for select
  to authenticated
  using (public.is_internal());

create policy "admin insert app_users"
  on public.app_users for insert
  to authenticated
  with check (public.is_admin());

create policy "admin update app_users"
  on public.app_users for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin delete app_users"
  on public.app_users for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- projects / photos: public reads published; internal full access
-- ---------------------------------------------------------------------------
create policy "public read published projects"
  on public.projects for select
  to anon, authenticated
  using (published or public.is_internal());

create policy "internal write projects"
  on public.projects for insert
  to authenticated
  with check (public.is_internal());

create policy "internal update projects"
  on public.projects for update
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal delete projects"
  on public.projects for delete
  to authenticated
  using (public.is_internal());

create policy "public read published photos"
  on public.photos for select
  to anon, authenticated
  using (
    public.is_internal()
    or (
      published
      and exists (
        select 1 from public.projects p
        where p.id = photos.project_id and p.published
      )
    )
  );

create policy "internal write photos"
  on public.photos for insert
  to authenticated
  with check (public.is_internal());

create policy "internal update photos"
  on public.photos for update
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal delete photos"
  on public.photos for delete
  to authenticated
  using (public.is_internal());

-- ---------------------------------------------------------------------------
-- Internal-only CRM tables: properties, transactions, contacts,
-- property_contacts, documents
-- ---------------------------------------------------------------------------
create policy "internal all properties"
  on public.properties for all
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal all transactions"
  on public.transactions for all
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal all contacts"
  on public.contacts for all
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal all property_contacts"
  on public.property_contacts for all
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal all documents"
  on public.documents for all
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

-- ---------------------------------------------------------------------------
-- leads: anonymous visitors may insert a fresh lead from the contact form;
-- only internal users can read/update/delete.
-- ---------------------------------------------------------------------------
create policy "public insert new leads"
  on public.leads for insert
  to anon, authenticated
  with check (status = 'new' and assigned_to is null);

create policy "internal read leads"
  on public.leads for select
  to authenticated
  using (public.is_internal());

create policy "internal update leads"
  on public.leads for update
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());

create policy "internal delete leads"
  on public.leads for delete
  to authenticated
  using (public.is_internal());

-- ---------------------------------------------------------------------------
-- payments: written only by edge functions (service role bypasses RLS);
-- internal users can read and annotate.
-- ---------------------------------------------------------------------------
create policy "internal read payments"
  on public.payments for select
  to authenticated
  using (public.is_internal());

create policy "internal update payments"
  on public.payments for update
  to authenticated
  using (public.is_internal())
  with check (public.is_internal());
