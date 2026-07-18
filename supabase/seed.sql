-- ============================================================================
-- seed.sql: demo data so the app is reviewable immediately.
--
-- Run AFTER migrations:
--   supabase db push && psql "$DATABASE_URL" -f supabase/seed.sql
--   (or paste into the Supabase SQL editor)
--
-- IMPORTANT: change the app_users email below to YOUR email before running,
-- or you will not be able to log in to /app.
--
-- Photo storage_path values starting with "/" resolve to assets bundled with
-- the site (apps/web/public). Real uploads store bucket paths instead.
-- Public presentation is finished-work only: every seeded photo is stage
-- 'after'; the Spa Bath project carries a real completed-work video.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Internal users  >>> CHANGE THIS EMAIL <<<
-- ---------------------------------------------------------------------------
insert into public.app_users (email, role, full_name) values
  ('owner@example.com', 'admin', 'Richard Ross'),
  ('ops@example.com', 'member', 'Operations Teammate')
on conflict (email) do nothing;

-- ---------------------------------------------------------------------------
-- Properties
-- ---------------------------------------------------------------------------
insert into public.properties
  (id, address, city, parcel_id, status, purchase_price, target_sale_price,
   arv_estimate, renovation_budget, actual_spend, contract_date, purchase_date, notes)
values
  ('a1000000-0000-4000-8000-000000000001',
   '214 Flamingo Drive', 'West Palm Beach', '74-43-43-15-01-014-0080',
   'renovating', 485000, 865000, 890000, 140000, 87500,
   '2026-02-10', '2026-03-14',
   'Mid-century 3/2, El Cid adjacent. Full gut of kitchen and both baths, new impact windows.'),
  ('a1000000-0000-4000-8000-000000000002',
   '89 Seabrook Lane', 'Jupiter', '30-42-41-09-02-006-0110',
   'under_contract', 610000, 1050000, 1100000, 180000, 0,
   '2026-06-18', null,
   'Waterfront-adjacent 4/3. Inspection scheduled; expecting seawall credit.'),
  ('a1000000-0000-4000-8000-000000000003',
   '1520 Banyan Court', 'Delray Beach', '12-43-46-17-23-000-0450',
   'sold', 395000, 725000, 740000, 115000, 121300,
   '2025-08-02', '2025-09-09',
   'Closed $9k over ask. Buyer agent relationship worth keeping; see contacts.');

update public.properties
   set listed_date = '2026-01-20', sold_date = '2026-03-02'
 where id = 'a1000000-0000-4000-8000-000000000003';

-- ---------------------------------------------------------------------------
-- Portfolio projects (three design-concept projects, published)
-- ---------------------------------------------------------------------------
insert into public.projects (id, slug, title, city, summary, scope, status, property_id, published, sort_order) values
  ('b2000000-0000-4000-8000-000000000004',
   'private-residence-spa-bath', 'Private Residence · Spa Bath', 'Palm Beach County',
   'A completed bathroom transformation, filmed the day we handed back the keys.',
   'Bathroom remodel: tile, glass, vanity, lighting, and fixtures.',
   'completed', null, true, 0),
  ('b2000000-0000-4000-8000-000000000001',
   'flamingo-drive-revival', 'Flamingo Drive Revival', 'West Palm Beach',
   'A 1958 mid-century ranch reimagined with a chef''s kitchen, spa baths, and seamless indoor-outdoor living.',
   'Full gut renovation: kitchen, two baths, impact windows and doors, white-oak flooring, landscape and pool deck.',
   'design_concept', 'a1000000-0000-4000-8000-000000000001', true, 1),
  ('b2000000-0000-4000-8000-000000000002',
   'seabrook-coastal-modern', 'Seabrook Coastal Modern', 'Jupiter',
   'Coastal-modern transformation of a four-bedroom family home minutes from the Jupiter Inlet.',
   'Design-build: reconfigured primary suite, custom millwork, wide-plank flooring, full exterior refresh.',
   'design_concept', 'a1000000-0000-4000-8000-000000000002', true, 2),
  ('b2000000-0000-4000-8000-000000000003',
   'banyan-court-estate', 'Banyan Court Estate', 'Delray Beach',
   'A tired 90s estate elevated with quiet-luxury finishes and a resort-caliber backyard.',
   'Full renovation: kitchen and bath remodel, new roof, porcelain-tile living areas, outdoor kitchen.',
   'design_concept', 'a1000000-0000-4000-8000-000000000003', true, 3);

-- Finished-work media. Paths are keys in the public "photos" storage bucket
-- (see docs/setup.md for the seed upload); replace with real uploads via /app/photos.
insert into public.photos (project_id, storage_path, room, stage, pair_group, alt_text, published, sort_order) values
  -- Private Residence: real completed-work video
  ('b2000000-0000-4000-8000-000000000004', 'portfolio/bathroom-reveal.mp4', 'bathroom', 'after', null, 'Video walkthrough of a completed bathroom renovation', true, 1),
  -- Flamingo Drive
  ('b2000000-0000-4000-8000-000000000001', 'portfolio/kitchen-flamingo.jpg', 'kitchen', 'after', null, 'White oak and marble chef''s kitchen with brass accents', true, 1),
  ('b2000000-0000-4000-8000-000000000001', 'portfolio/bath-flamingo.jpg', 'primary bath', 'after', null, 'Spa bath with freestanding tub and honed marble', true, 2),
  -- Seabrook
  ('b2000000-0000-4000-8000-000000000002', 'portfolio/exterior-seabrook.jpg', 'exterior', 'after', null, 'Coastal modern exterior at golden hour with royal palms', true, 1),
  ('b2000000-0000-4000-8000-000000000002', 'portfolio/living-seabrook.jpg', 'living room', 'after', null, 'Double-height living room opening to the pool', true, 2),
  -- Banyan Court
  ('b2000000-0000-4000-8000-000000000003', 'portfolio/pool-banyan.jpg', 'backyard', 'after', null, 'Resort-style pool with sun shelf and outdoor kitchen loggia', true, 1),
  ('b2000000-0000-4000-8000-000000000003', 'portfolio/kitchen-banyan.jpg', 'kitchen', 'after', null, 'White kitchen with navy island and brass lantern pendants', true, 2);

-- ---------------------------------------------------------------------------
-- Contacts
-- ---------------------------------------------------------------------------
insert into public.contacts (id, name, role, company, phone, email, license_number, notes) values
  ('c3000000-0000-4000-8000-000000000001', 'Marisol Vega', 'real_estate_agent', 'Vega Luxury Group', '561-555-0142', 'marisol@vegaluxury.example', 'SL3487721', 'Top listing agent for El Cid / SoSo. Gets us off-market previews.'),
  ('c3000000-0000-4000-8000-000000000002', 'Dan Whitfield', 'contractor', 'Whitfield Builders', '561-555-0177', 'dan@whitfieldbuilders.example', 'CGC1528840', 'Primary GC. Reliable on kitchens/baths; books out ~6 weeks.'),
  ('c3000000-0000-4000-8000-000000000003', 'Priya Raman', 'inspector', 'Coastline Inspections', '561-555-0163', 'priya@coastlineinspect.example', 'HI11209', 'Fast turnaround, thorough on roofs and seawalls.'),
  ('c3000000-0000-4000-8000-000000000004', 'Tom Alvarez', 'wholesaler', 'PBC Deal Flow', '561-555-0190', 'tom@pbcdealflow.example', null, 'Sends 2-3 off-market packets a month. Verify comps himself.'),
  ('c3000000-0000-4000-8000-000000000005', 'Elena Marsh', 'title_company', 'Marsh Title & Escrow', '561-555-0128', 'elena@marshtitle.example', null, 'Handled Banyan Court closing. Clean and fast.');

insert into public.property_contacts (property_id, contact_id, role, notes) values
  ('a1000000-0000-4000-8000-000000000001', 'c3000000-0000-4000-8000-000000000002', 'general_contractor', 'Fixed-bid on kitchen/baths; T&M on windows.'),
  ('a1000000-0000-4000-8000-000000000001', 'c3000000-0000-4000-8000-000000000001', 'listing_agent', 'Will list at completion, 2.5% listing side.'),
  ('a1000000-0000-4000-8000-000000000002', 'c3000000-0000-4000-8000-000000000003', 'inspector', 'Inspection 6/24; seawall addendum pending.'),
  ('a1000000-0000-4000-8000-000000000002', 'c3000000-0000-4000-8000-000000000004', 'seller', 'Sourced off-market via PBC Deal Flow.'),
  ('a1000000-0000-4000-8000-000000000003', 'c3000000-0000-4000-8000-000000000001', 'listing_agent', null),
  ('a1000000-0000-4000-8000-000000000003', 'c3000000-0000-4000-8000-000000000005', 'title_company', null);

-- ---------------------------------------------------------------------------
-- Transactions
-- ---------------------------------------------------------------------------
insert into public.transactions (property_id, type, price, closing_date, title_company, lender, commission, notes) values
  ('a1000000-0000-4000-8000-000000000001', 'purchase', 485000, '2026-03-14', 'Marsh Title & Escrow', 'Hard money: Shoreline Capital, 10.5%', 0, 'Closed in 21 days. Points: 2.'),
  ('a1000000-0000-4000-8000-000000000003', 'purchase', 395000, '2025-09-09', 'Marsh Title & Escrow', 'Cash', 0, null),
  ('a1000000-0000-4000-8000-000000000003', 'sale', 734000, '2026-03-02', 'Marsh Title & Escrow', null, 18350, 'Sold $9k over ask, 5% total commission split.');

-- ---------------------------------------------------------------------------
-- Leads across the pipeline
-- ---------------------------------------------------------------------------
insert into public.leads (source, name, email, phone, city, project_type, budget_range, message, status) values
  ('website', 'Karen Delgado', 'karen.d@example.com', '561-555-0104', 'Palm Beach Gardens', 'Kitchen & Bath', '$100k–$250k', 'Looking to remodel kitchen and two baths before the holidays.', 'new'),
  ('referral', 'James Okafor', 'j.okafor@example.com', '561-555-0119', 'Boca Raton', 'Full Renovation', '$250k+', 'Referred by Marisol Vega. Whole-home renovation of a 1989 estate.', 'contacted'),
  ('website', 'Sophie Tran', 'sophie.tran@example.com', null, 'Jupiter', 'Addition', '$100k–$250k', 'Considering a primary-suite addition; want design-build.', 'qualified'),
  ('instagram', 'Mike Rosen', 'mrosen@example.com', '561-555-0186', 'Delray Beach', 'Full Renovation', '$250k+', 'Capital partner seeking renovation JV opportunities in Delray.', 'quoted'),
  ('website', 'Ana Beltran', 'ana.b@example.com', '561-555-0151', 'West Palm Beach', 'Kitchen & Bath', '$50k–$100k', 'Galley kitchen opening + island. Timeline flexible.', 'won');

-- ---------------------------------------------------------------------------
-- Payments (as if written by the stripe-webhook function)
-- ---------------------------------------------------------------------------
insert into public.payments
  (stripe_session_id, stripe_payment_intent_id, lead_id, amount_cents, currency, plan_terms, status, description)
select
  'cs_test_seed_0001', 'pi_test_seed_0001', l.id, 500000, 'usd',
  'one-time deposit', 'succeeded', 'Design deposit for the Beltran kitchen'
from public.leads l where l.email = 'ana.b@example.com';

insert into public.payments
  (stripe_session_id, stripe_subscription_id, lead_id, amount_cents, currency, plan_terms, status, description)
select
  'cs_test_seed_0002', 'sub_test_seed_0002', l.id, 250000, 'usd',
  '6 monthly installments', 'active', 'Payment plan for the Rosen partnership retainer'
from public.leads l where l.email = 'mrosen@example.com';
