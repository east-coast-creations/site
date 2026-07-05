-- ============================================================================
-- 0003_storage.sql — Storage buckets + object policies
--
--   photos     public bucket — portfolio and project photos. Anyone can view
--              (public URL); only internal users can upload/modify/delete.
--   documents  private bucket — contracts, inspections, permits, insurance.
--              Internal users only; access via signed URLs in the app.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photos', 'photos', true, 52428800,
   array['image/jpeg', 'image/png', 'image/webp', 'image/avif',
         'video/mp4', 'video/quicktime', 'video/webm']),
  ('documents', 'documents', false, 26214400, null)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- photos bucket
-- ---------------------------------------------------------------------------
create policy "public read photos bucket"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'photos');

create policy "internal upload photos bucket"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'photos' and public.is_internal());

create policy "internal update photos bucket"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'photos' and public.is_internal())
  with check (bucket_id = 'photos' and public.is_internal());

create policy "internal delete photos bucket"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'photos' and public.is_internal());

-- ---------------------------------------------------------------------------
-- documents bucket (private)
-- ---------------------------------------------------------------------------
create policy "internal read documents bucket"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'documents' and public.is_internal());

create policy "internal upload documents bucket"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documents' and public.is_internal());

create policy "internal update documents bucket"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'documents' and public.is_internal())
  with check (bucket_id = 'documents' and public.is_internal());

create policy "internal delete documents bucket"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documents' and public.is_internal());
