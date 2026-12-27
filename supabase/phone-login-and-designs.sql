-- Update 5: sign in with mobile number + saved demo-builder designs.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again; it deletes no data.
-- (schema.sql must have been run before.)

create extension if not exists pgcrypto with schema extensions;

-- ───────── Sign in with mobile number ─────────
-- Accounts still have an email (Supabase Auth needs one); this lets people type their mobile
-- number instead. The number is matched against profiles.phone, and the email is returned
-- ONLY when the password is right, so numbers can't be used to look up emails.

-- 0935..., 935..., +98935..., 0098935... and Persian/Arabic digits all become 0935...
create or replace function public.normalize_phone(p text) returns text
language sql immutable set search_path = '' as $$
  select case
    when d like '0098%' then '0' || substr(d, 5)
    when d like '98%' and length(d) = 12 then '0' || substr(d, 3)
    when d like '9%' and length(d) = 10 then '0' || d
    else d end
  from (select regexp_replace(translate(coalesce(p, ''), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '\D', '', 'g') as d) s;
$$;

create index if not exists profiles_phone_norm on public.profiles (public.normalize_phone(phone));

-- Failed and successful look-ups per number, for a simple brute-force limit. No API access.
create table if not exists public.phone_login_attempts (
  phone text not null,
  at timestamptz not null default now()
);
create index if not exists phone_login_attempts_phone_at on public.phone_login_attempts (phone, at);
alter table public.phone_login_attempts enable row level security;
revoke all on public.phone_login_attempts from anon, authenticated;

-- Tries per visitor, over all numbers: without this, one sender could test a common password against thousands of numbers.
-- Only a one-way hash of the IP address is kept, for one day. No API access.
create table if not exists public.phone_login_hits (
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists phone_login_hits_ip_at on public.phone_login_hits (ip, at);
alter table public.phone_login_hits enable row level security;
revoke all on public.phone_login_hits from anon, authenticated;

create or replace function public.email_for_phone_login(p_phone text, p_password text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_phone text := public.normalize_phone(left(p_phone, 40));
  v_row record;
  v_seen boolean := false;
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := md5(coalesce(v_headers->>'cf-connecting-ip', split_part(v_headers->>'x-forwarded-for', ',', 1), 'unknown'));
begin
  if char_length(v_phone) not between 10 and 15 or char_length(coalesce(p_password, '')) not between 8 and 72 then return null; end if;
  -- Per visitor. The limit is roomy because phones on one mobile network can share an address. Refused tries are not
  -- counted, so a full window empties by itself.
  perform pg_advisory_xact_lock(hashtext('phone_login_ip:' || v_ip));
  if (select count(*) from public.phone_login_hits
       where ip = v_ip and at > now() - interval '15 minutes') >= 60 then raise exception 'rate_limited'; end if;
  insert into public.phone_login_hits (ip) values (v_ip);
  delete from public.phone_login_hits where at < now() - interval '1 day';
  -- One at a time per number, so parallel guesses cannot slip past the count.
  perform pg_advisory_xact_lock(hashtext('phone_login:' || v_phone));
  if (select count(*) from public.phone_login_attempts
       where phone = v_phone and at > now() - interval '15 minutes') >= 8 then raise exception 'rate_limited'; end if;
  insert into public.phone_login_attempts (phone) values (v_phone);
  delete from public.phone_login_attempts where at < now() - interval '1 day';
  -- Find the number first, then check only those passwords. An admin's number is printed on the site,
  -- so admins sign in with email or Google only.
  for v_row in
    select u.email, u.encrypted_password as hash
      from (select p.id from public.profiles p
             where public.normalize_phone(p.phone) = v_phone and p.role <> 'admin'
             order by p.created_at limit 3) p
      join auth.users u on u.id = p.id
     where coalesce(u.encrypted_password, '') <> ''
  loop
    v_seen := true;
    if v_row.hash = extensions.crypt(p_password, v_row.hash) then return v_row.email; end if;
  end loop;
  -- An unknown number takes as long as a wrong password, so numbers cannot be probed.
  if not v_seen then perform extensions.crypt(p_password, extensions.gen_salt('bf', 10)); end if;
  return null;
end;
$$;
revoke all on function public.email_for_phone_login(text, text) from public;
grant execute on function public.email_for_phone_login(text, text) to anon, authenticated;

-- ───────── Demo-builder designs ─────────
-- One saved design per user and business type; the builder saves it as the user edits.
create table if not exists public.demo_designs (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  business text not null check (char_length(business) between 2 and 30),
  brand text not null default '' check (char_length(brand) <= 60),
  settings jsonb not null default '{}'::jsonb check (pg_column_size(settings) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, business)
);
-- Only the builder's own business types, and only plain text values, so a saved design can never break a list that shows it.
-- "not valid": rows saved earlier are left alone; new ones are checked.
alter table public.demo_designs drop constraint if exists demo_designs_business_known;
alter table public.demo_designs add constraint demo_designs_business_known
  check (business in ('restaurant', 'clinic', 'shop', 'realestate', 'hotel', 'fitness', 'beauty', 'law', 'interior', 'education')) not valid;
alter table public.demo_designs drop constraint if exists demo_designs_settings_flat;
alter table public.demo_designs add constraint demo_designs_settings_flat
  check (jsonb_typeof(settings) = 'object' and not jsonb_path_exists(settings, '$.* ? (@.type() != "string")')) not valid;
alter table public.demo_designs enable row level security;
grant select, insert, update, delete on public.demo_designs to authenticated;

create or replace function public.demo_designs_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.user_id := coalesce(old.user_id, auth.uid(), new.user_id);
  new.updated_at := now();
  if tg_op = 'UPDATE' then new.created_at := old.created_at; end if;
  return new;
end;
$$;
drop trigger if exists demo_designs_stamp on public.demo_designs;
create trigger demo_designs_stamp before insert or update on public.demo_designs
  for each row execute function public.demo_designs_stamp();

drop policy if exists "designs read" on public.demo_designs;
drop policy if exists "designs insert" on public.demo_designs;
drop policy if exists "designs update" on public.demo_designs;
drop policy if exists "designs delete" on public.demo_designs;
create policy "designs read" on public.demo_designs for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "designs insert" on public.demo_designs for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "designs update" on public.demo_designs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "designs delete" on public.demo_designs for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- ───────── Make the owner admin, with a mobile number for sign-in ─────────
-- Sign up once on /account, then put YOUR email below and run this line on its own.
-- (By email on purpose: anyone can type any number into their profile.)
--
--   update public.profiles set role = 'admin', phone = '09352505353' where email = 'YOUR-EMAIL@example.com';
