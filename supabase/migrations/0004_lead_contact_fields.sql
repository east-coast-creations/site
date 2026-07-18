-- Contact form collects a mailing address and a preferred time to be reached.
-- Older lead columns (project_type, budget_range, city, message) stay in place
-- for existing rows and the internal CRM; new public submissions leave them null.
alter table public.leads
  add column if not exists address text,
  add column if not exists preferred_contact_time text;
