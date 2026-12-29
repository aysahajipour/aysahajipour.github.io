-- Mobile numbers and consent to text messages, 2026-12-29.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again; it deletes nothing.
-- Until it is run the site works and numbers are saved; only the consent does not show in the admin panel yet.
-- schema.sql contains the same change, so a new database does not need this file.

alter table public.profiles add column if not exists sms_ok boolean not null default false;
alter table public.profiles add column if not exists sms_ok_at timestamptz;

-- Consent to text messages (sms_ok) is ticked by the visitor. The site writes it, with the mobile number, into the
-- sign-in's own data; this copies both into the profile, where the admin panel reads them. It never blocks a sign-in.
create or replace function public.sync_profile_contact() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set
    phone = case when coalesce(new.raw_user_meta_data ->> 'phone', '') <> '' then left(new.raw_user_meta_data ->> 'phone', 30) else phone end,
    sms_ok = coalesce(new.raw_user_meta_data ->> 'sms_ok', '') = 'true'
  where id = new.id;
  return new;
exception when others then
  raise warning 'sync_profile_contact: %', sqlerrm;
  return new;
end;
$$;
revoke all on function public.sync_profile_contact() from public, anon, authenticated;
-- The name sorts after on_auth_user_created, so on a new account the profile is already there.
drop trigger if exists on_auth_user_contact on auth.users;
drop trigger if exists on_auth_user_created_contact on auth.users;
create trigger on_auth_user_created_contact after insert or update of raw_user_meta_data on auth.users
  for each row execute function public.sync_profile_contact();

-- When the consent was given or taken back: set here, never by the browser.
create or replace function public.stamp_sms_consent() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.sms_ok_at := case when new.sms_ok then now() end;
  elsif new.sms_ok is distinct from old.sms_ok then
    new.sms_ok_at := now();
  else
    new.sms_ok_at := old.sms_ok_at;
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_sms_stamp on public.profiles;
create trigger profiles_sms_stamp before insert or update on public.profiles
  for each row execute function public.stamp_sms_consent();

-- People who already signed up on the new form before this file was run.
update public.profiles p set sms_ok = true
  from auth.users u where u.id = p.id and u.raw_user_meta_data ->> 'sms_ok' = 'true' and not p.sms_ok;
