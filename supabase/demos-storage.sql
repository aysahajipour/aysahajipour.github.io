-- Members-only demos (server-side lock).
-- Run once in Supabase → SQL Editor. The deploy (scripts/seal-demos.mjs) uploads each demo site to the
-- private Storage bucket "demos"; this lets signed-in users read it and nobody else.
-- Safe to run again.

insert into storage.buckets (id, name, public)
values ('demos', 'demos', false)
on conflict (id) do update set public = false;

drop policy if exists "Signed-in users can read demos" on storage.objects;
create policy "Signed-in users can read demos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'demos');

-- No insert/update/delete policy: only the deploy (service role key) writes to the bucket.
