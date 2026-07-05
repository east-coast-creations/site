-- ============================================================================
-- 0001_schema.sql — East Coast Creations core schema
-- Enums, tables, indexes, updated_at triggers.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('admin', 'member');

create type public.property_status as enum (
  'scouting', 'under_contract', 'owned', 'renovating',
  'listed', 'sold', 'transferred_to_homes'
);

create type public.transaction_type as enum ('purchase', 'sale', 'transfer');

create type public.contact_role as enum (
  'real_estate_agent', 'contractor', 'inspector', 'buyer',
  'wholesaler', 'lender', 'title_company', 'designer', 'other'
);

create type public.property_contact_role as enum (
  'listing_agent', 'buyer_agent', 'general_contractor', 'subcontractor',
  'inspector', 'lender', 'title_company', 'buyer', 'seller', 'designer', 'other'
);

create type public.document_kind as enum (
  'contract', 'inspection', 'permit', 'insurance', 'closing', 'other'
);

create type public.lead_status as enum (
  'new', 'contacted', 'qualified', 'quoted', 'won', 'lost'
);

create type public.project_status as enum (
  'design_concept', 'in_progress', 'completed'
);

create type public.photo_stage as enum ('before', 'during', 'after');

create type public.payment_status as enum (
  'pending', 'active', 'succeeded', 'failed', 'canceled', 'refunded'
);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- app_users — allowlist of internal users. A person can be invited (row by
-- email) before they ever sign in; user_id is backfilled on first login by
-- the handle_new_user trigger below.
-- ---------------------------------------------------------------------------
create table public.app_users (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique check (email = lower(email)),
  user_id     uuid unique references auth.users (id) on delete set null,
  role        public.app_role not null default 'member',
  full_name   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger app_users_updated_at
  before update on public.app_users
  for each row execute function public.set_updated_at();

-- Link auth.users to app_users on signup/login.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.app_users
     set user_id = new.id
   where email = lower(new.email)
     and user_id is null;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Public portfolio: projects + photos
-- ---------------------------------------------------------------------------
create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title         text not null,
  city          text not null default 'West Palm Beach',
  summary       text,
  scope         text,                                   -- scope-of-work summary shown on the card
  status        public.project_status not null default 'design_concept',
  property_id   uuid,                                   -- FK added after properties table
  published     boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create table public.photos (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects (id) on delete cascade,
  -- Path inside the "photos" storage bucket. Seed rows may hold a full https
  -- URL for demo placeholders; the frontend handles both.
  storage_path  text not null,
  room          text,                                   -- kitchen, primary bath, exterior, ...
  stage         public.photo_stage not null default 'after',
  -- Photos sharing a pair_group within a project form a before/after pair.
  pair_group    text,
  alt_text      text,
  published     boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger photos_updated_at
  before update on public.photos
  for each row execute function public.set_updated_at();

create index photos_project_idx on public.photos (project_id);
create index photos_published_idx on public.photos (published) where published;

-- ---------------------------------------------------------------------------
-- CRM: properties
-- ---------------------------------------------------------------------------
create table public.properties (
  id                 uuid primary key default gen_random_uuid(),
  address            text not null,
  city               text not null default 'West Palm Beach',
  parcel_id          text,
  status             public.property_status not null default 'scouting',
  purchase_price     numeric(12,2),
  target_sale_price  numeric(12,2),
  arv_estimate       numeric(12,2),
  renovation_budget  numeric(12,2),
  actual_spend       numeric(12,2) not null default 0,
  contract_date      date,
  purchase_date      date,
  listed_date        date,
  sold_date          date,
  notes              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create trigger properties_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

create index properties_status_idx on public.properties (status);

alter table public.projects
  add constraint projects_property_fk
  foreign key (property_id) references public.properties (id) on delete set null;

-- ---------------------------------------------------------------------------
-- CRM: transactions
-- ---------------------------------------------------------------------------
create table public.transactions (
  id             uuid primary key default gen_random_uuid(),
  property_id    uuid not null references public.properties (id) on delete cascade,
  type           public.transaction_type not null,
  price          numeric(12,2) not null,
  closing_date   date,
  title_company  text,
  lender         text,
  commission     numeric(12,2),
  notes          text,
  document_links text[],                                -- external links; files go in documents
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger transactions_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

create index transactions_property_idx on public.transactions (property_id);

-- ---------------------------------------------------------------------------
-- CRM: contacts + property_contacts join
-- ---------------------------------------------------------------------------
create table public.contacts (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  role           public.contact_role not null default 'other',
  company        text,
  phone          text,
  email          text,
  license_number text,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger contacts_updated_at
  before update on public.contacts
  for each row execute function public.set_updated_at();

create table public.property_contacts (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  contact_id  uuid not null references public.contacts (id) on delete cascade,
  role        public.property_contact_role not null default 'other',
  notes       text,
  created_at  timestamptz not null default now(),
  unique (property_id, contact_id, role)
);

create index property_contacts_property_idx on public.property_contacts (property_id);
create index property_contacts_contact_idx on public.property_contacts (contact_id);

-- ---------------------------------------------------------------------------
-- CRM: documents (Supabase Storage references, private "documents" bucket)
-- ---------------------------------------------------------------------------
create table public.documents (
  id           uuid primary key default gen_random_uuid(),
  property_id  uuid not null references public.properties (id) on delete cascade,
  kind         public.document_kind not null default 'other',
  title        text not null,
  storage_path text not null,                           -- path in "documents" bucket
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

create index documents_property_idx on public.documents (property_id);

-- ---------------------------------------------------------------------------
-- CRM: leads (public site inserts, internal users manage)
-- ---------------------------------------------------------------------------
create table public.leads (
  id           uuid primary key default gen_random_uuid(),
  source       text not null default 'website',
  name         text not null,
  email        text,
  phone        text,
  city         text,
  project_type text,                                    -- full renovation, kitchen & bath, ...
  budget_range text,                                    -- "$50k–$100k" etc.
  message      text,
  status       public.lead_status not null default 'new',
  assigned_to  uuid references public.app_users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger leads_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

create index leads_status_idx on public.leads (status);

-- ---------------------------------------------------------------------------
-- CRM: payments — populated by the stripe-webhook edge function (service role)
-- ---------------------------------------------------------------------------
create table public.payments (
  id                       uuid primary key default gen_random_uuid(),
  stripe_session_id        text unique,
  stripe_payment_intent_id text,
  stripe_subscription_id   text,
  stripe_customer_id       text,
  property_id              uuid references public.properties (id) on delete set null,
  lead_id                  uuid references public.leads (id) on delete set null,
  amount_cents             integer not null,
  currency                 text not null default 'usd',
  plan_terms               text,                        -- "one-time deposit" / "6 monthly installments"
  status                   public.payment_status not null default 'pending',
  description              text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create trigger payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

create index payments_property_idx on public.payments (property_id);
create index payments_lead_idx on public.payments (lead_id);
