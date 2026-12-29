-- Schema for the customer panel (/account) and admin panel (/admin).
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to run again: it only creates what is missing and replaces policies.

-- ───────── Tables ─────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  -- Nullable: deleting a customer keeps their orders (for the books) with no owner.
  user_id uuid references public.profiles (id) on delete set null,
  title text not null check (char_length(title) between 2 and 120),
  project_type text not null default '',
  package text not null default '',
  features text[] not null default '{}',
  budget text not null default '',
  timeline text not null default '',
  details text not null default '' check (char_length(details) <= 4000),
  contact_method text not null default '',
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'quoted', 'in_progress', 'delivered', 'cancelled')),
  quote text not null default '' check (char_length(quote) <= 2000),
  admin_note text not null default '' check (char_length(admin_note) <= 2000),
  accepted_quote text not null default '',
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  -- updated_at: last change to the order row (used to detect conflicting saves).
  -- last_activity_at: last message or status change by anyone (used for sorting and unread markers).
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

-- Upgrades from earlier versions of this file.
alter table public.orders add column if not exists accepted_quote text not null default '';
alter table public.orders add column if not exists accepted_at timestamptz;
alter table public.orders alter column user_id drop not null;
do $$
begin
  if not exists (select 1 from pg_constraint
      where conrelid = 'public.orders'::regclass and conname = 'orders_user_id_fkey' and confdeltype = 'n') then
    alter table public.orders drop constraint if exists orders_user_id_fkey;
    alter table public.orders add constraint orders_user_id_fkey
      foreign key (user_id) references public.profiles (id) on delete set null;
  end if;
end $$;
-- last_activity_at is added (and back-filled) further down, after the triggers that protect it.

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  -- Null once the sender's account was deleted (the conversation is kept with the order).
  sender_id uuid references public.profiles (id) on delete set null,
  from_admin boolean not null default false,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
-- Upgrade: earlier versions deleted a user's messages along with their account.
alter table public.order_messages alter column sender_id drop not null;
do $$
begin
  if not exists (select 1 from pg_constraint
      where conrelid = 'public.order_messages'::regclass and conname = 'order_messages_sender_id_fkey' and confdeltype = 'n') then
    alter table public.order_messages drop constraint if exists order_messages_sender_id_fkey;
    alter table public.order_messages add constraint order_messages_sender_id_fkey
      foreign key (sender_id) references public.profiles (id) on delete set null;
  end if;
end $$;
create index if not exists order_messages_order_idx on public.order_messages (order_id, created_at);
create index if not exists order_messages_sender_idx on public.order_messages (sender_id, created_at);

-- When each user last opened each order (unread markers in both panels).
create table if not exists public.order_reads (
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (order_id, user_id)
);

-- ───────── Helpers ─────────
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- New sign-ups get a customer profile automatically.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80),
    left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 30)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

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

-- Customers may only edit their name and phone; only admins change roles.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- SQL editor / service role
  if not public.is_admin() then
    new.id := old.id;
    new.role := old.role;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  if new.id = auth.uid() and old.role = 'admin' and new.role <> 'admin' then
    raise exception 'You cannot remove your own admin role';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Orders. Customers create orders as "new" and may cancel them while new/reviewing/quoted;
-- accepting a quote goes through accept_quote() below. Everything else is admin-only.
-- Non-admins are limited to 5 new orders a day (spam).
--
-- The functions in this file that must change orders on someone's behalf (a new message,
-- accept_quote) are SECURITY DEFINER and set the transaction-local flag aysa.internal = '1'
-- for that one statement. Anyone can set that flag (set_config is public), so the guard runs
-- as the caller (SECURITY INVOKER) and trusts the flag only when the statement runs as the
-- owner of those functions, never as an API role (anon / authenticated).
create or replace function public.guard_order_write() returns trigger
language plpgsql security invoker set search_path = public as $$
declare
  admin boolean;
begin
  if coalesce(current_setting('aysa.internal', true), '') = '1'
     and current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  -- An update that changes nothing (apart from the timestamps it would bump) keeps the row,
  -- and its updated_at, as it was: for everyone, admins and the SQL editor included.
  if tg_op = 'UPDATE'
     and (to_jsonb(new) - 'updated_at' - 'last_activity_at') = (to_jsonb(old) - 'updated_at' - 'last_activity_at') then
    return old;
  end if;

  -- A quote with no text would leave the customer nothing to accept.
  if new.status = 'quoted' and btrim(new.quote) = ''
     and (tg_op = 'INSERT' or old.status <> 'quoted' or new.quote <> old.quote)
     and (auth.uid() is null or public.is_admin()) then
    raise exception 'quote_required';
  end if;

  if auth.uid() is null then -- SQL editor / service role
    new.updated_at := now();
    if tg_op = 'INSERT' or new.status <> old.status then new.last_activity_at := now(); end if;
    return new;
  end if;
  admin := public.is_admin();

  if tg_op = 'INSERT' then
    if not admin then
      -- Serialise this user's inserts so parallel requests cannot slip past the count.
      perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
      if (select count(*) from public.orders where user_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
        raise exception 'rate_limited';
      end if;
      new.user_id := auth.uid();
      new.status := 'new';
      new.quote := '';
      new.admin_note := '';
      new.accepted_quote := '';
      new.accepted_at := null;
      new.created_at := now();
    end if;
    new.updated_at := now();
    new.last_activity_at := now();
    return new;
  end if;

  if not admin then
    if new.status <> old.status
       and not (new.status = 'cancelled' and old.status in ('new', 'reviewing', 'quoted')) then
      raise exception 'Not allowed';
    end if;
    new.id := old.id; new.title := old.title; new.project_type := old.project_type;
    new.package := old.package; new.features := old.features; new.budget := old.budget;
    new.timeline := old.timeline; new.details := old.details; new.contact_method := old.contact_method;
    new.quote := old.quote; new.admin_note := old.admin_note; new.created_at := old.created_at;
    new.accepted_quote := old.accepted_quote; new.accepted_at := old.accepted_at;
    new.updated_at := old.updated_at; new.last_activity_at := old.last_activity_at;
    -- The owner may only change through ON DELETE SET NULL when their profile is deleted.
    if not (new.user_id is null and old.user_id is not null
            and not exists (select 1 from public.profiles where id = old.user_id)) then
      new.user_id := old.user_id;
    end if;
    -- Nothing the customer may change actually changed: keep the row (and updated_at) as it was.
    if new is not distinct from old then return old; end if;
  end if;

  new.updated_at := now();
  if new.status <> old.status then new.last_activity_at := now(); end if;
  return new;
end;
$$;
drop trigger if exists orders_guard on public.orders;
create trigger orders_guard before insert or update on public.orders
  for each row execute function public.guard_order_write();

-- Messages: the sender and side are always set by the server; customers cannot write
-- on cancelled or delivered orders and are limited to 20 messages per 10 minutes.
create or replace function public.guard_message_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  admin boolean := public.is_admin();
begin
  if auth.uid() is null then raise exception 'Not allowed'; end if;
  if not admin then
    perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
    if (select count(*) from public.order_messages
        where sender_id = auth.uid() and created_at > now() - interval '10 minutes') >= 20 then
      raise exception 'rate_limited';
    end if;
    if exists (select 1 from public.orders
        where id = new.order_id and user_id = auth.uid() and status in ('cancelled', 'delivered')) then
      raise exception 'order_closed';
    end if;
  end if;
  new.sender_id := auth.uid();
  new.from_admin := admin;
  new.created_at := now();
  return new;
end;
$$;
drop trigger if exists order_messages_guard on public.order_messages;
create trigger order_messages_guard before insert on public.order_messages
  for each row execute function public.guard_message_insert();

-- After a message (so only once RLS accepted it): every message moves last_activity_at;
-- only a customer's message also moves updated_at, so the admin's own reply never makes
-- the admin's next save look like a conflict, while a customer's new message does.
create or replace function public.bump_order_activity() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('aysa.internal', '1', true);
  if new.from_admin then
    update public.orders set last_activity_at = now() where id = new.order_id;
  else
    update public.orders set last_activity_at = now(), updated_at = now() where id = new.order_id;
  end if;
  perform set_config('aysa.internal', '', true);
  return null;
end;
$$;
drop trigger if exists order_messages_activity on public.order_messages;
create trigger order_messages_activity after insert on public.order_messages
  for each row execute function public.bump_order_activity();

-- The customer accepts the quote they saw. p_quote is the quote text as the customer's page
-- showed it: if the admin changed the quote since, nothing happens ('stale'). Other admin
-- saves (e.g. a private note) do not get in the way.
drop function if exists public.accept_quote(uuid, timestamptz);
create or replace function public.accept_quote(p_id uuid, p_quote text) returns void
language plpgsql security definer set search_path = public as $$
declare
  done boolean;
begin
  if auth.uid() is null then raise exception 'Not allowed'; end if;
  perform set_config('aysa.internal', '1', true);
  update public.orders
     set status = 'in_progress', accepted_quote = quote, accepted_at = now(),
         updated_at = now(), last_activity_at = now()
   where id = p_id and user_id = auth.uid() and status = 'quoted'
     and btrim(quote) <> '' and quote = p_quote;
  done := found;
  perform set_config('aysa.internal', '', true);
  if not done then raise exception 'stale'; end if;
end;
$$;
revoke all on function public.accept_quote(uuid, text) from public, anon;
grant execute on function public.accept_quote(uuid, text) to authenticated;

-- Unread markers: read_at is always the server's time.
create or replace function public.stamp_order_read() returns trigger
language plpgsql as $$
begin
  new.read_at := now();
  if tg_op = 'UPDATE' then new.order_id := old.order_id; new.user_id := old.user_id; end if;
  return new;
end;
$$;
drop trigger if exists order_reads_stamp on public.order_reads;
create trigger order_reads_stamp before insert or update on public.order_reads
  for each row execute function public.stamp_order_read();

-- last_activity_at for databases created by an earlier version of this file:
-- back-filled from the last message or row change, without touching updated_at.
do $$
begin
  if not exists (select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'orders' and column_name = 'last_activity_at') then
    alter table public.orders add column last_activity_at timestamptz;
    perform set_config('aysa.internal', '1', true);
    update public.orders o set last_activity_at = greatest(o.updated_at,
      coalesce((select max(m.created_at) from public.order_messages m where m.order_id = o.id), o.updated_at));
    perform set_config('aysa.internal', '', true);
    alter table public.orders alter column last_activity_at set default now();
    alter table public.orders alter column last_activity_at set not null;
  end if;
end $$;

-- ───────── API access ─────────
-- Newer Supabase projects may not expose new tables to the Data API by default.
-- RLS below decides which rows each user can actually touch.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.orders, public.order_messages to authenticated;
grant select, insert, update on public.order_reads to authenticated;
revoke all on public.profiles, public.orders, public.order_messages, public.order_reads from anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ───────── Row level security ─────────
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_messages enable row level security;
alter table public.order_reads enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select
  using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "profiles update" on public.profiles;
create policy "profiles update" on public.profiles for update
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "orders read" on public.orders;
create policy "orders read" on public.orders for select
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "orders insert" on public.orders;
create policy "orders insert" on public.orders for insert
  with check ((select auth.uid()) is not null and (user_id = (select auth.uid()) or (select public.is_admin())));
drop policy if exists "orders update" on public.orders;
create policy "orders update" on public.orders for update
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "orders delete" on public.orders;
create policy "orders delete" on public.orders for delete
  using ((select public.is_admin()));

drop policy if exists "messages read" on public.order_messages;
create policy "messages read" on public.order_messages for select
  using ((select public.is_admin()) or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
drop policy if exists "messages insert" on public.order_messages;
create policy "messages insert" on public.order_messages for insert
  with check ((select public.is_admin()) or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- Each user sees and writes only their own read markers, and only for orders they can see.
drop policy if exists "reads read" on public.order_reads;
create policy "reads read" on public.order_reads for select
  using (user_id = (select auth.uid()));
drop policy if exists "reads insert" on public.order_reads;
create policy "reads insert" on public.order_reads for insert
  with check (user_id = (select auth.uid()) and ((select public.is_admin())
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))));
drop policy if exists "reads update" on public.order_reads;
create policy "reads update" on public.order_reads for update
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and ((select public.is_admin())
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))));

-- ───────── Private admin notes ─────────
-- RLS limits rows, not columns: without this a customer could read the
-- admin's private note on their own order through the public API.
-- Customers get every column except admin_note; admins read notes through
-- admin_order_notes(), which checks is_admin().
revoke select on public.orders from anon, authenticated;
grant select (id, user_id, title, project_type, package, features, budget, timeline, details,
  contact_method, status, quote, accepted_quote, accepted_at, created_at, updated_at, last_activity_at)
  on public.orders to authenticated;

create or replace function public.admin_order_notes()
returns table (id uuid, admin_note text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  return query select o.id, o.admin_note from public.orders o;
end;
$$;
revoke all on function public.admin_order_notes() from public, anon;
grant execute on function public.admin_order_notes() to authenticated;

-- ───────── Field limits ─────────
-- Added NOT VALID: they apply to every new or changed row without failing on old data.
do $$
declare c record;
begin
  for c in select * from (values
    ('orders', 'orders_project_type_len', 'char_length(project_type) <= 80'),
    ('orders', 'orders_package_len', 'char_length(package) <= 80'),
    ('orders', 'orders_budget_len', 'char_length(budget) <= 80'),
    ('orders', 'orders_timeline_len', 'char_length(timeline) <= 80'),
    ('orders', 'orders_contact_len', 'char_length(contact_method) <= 80'),
    ('orders', 'orders_features_len', 'cardinality(features) <= 30 and char_length(array_to_string(features, '','')) <= 2000'),
    ('profiles', 'profiles_name_len', 'char_length(full_name) <= 80'),
    ('profiles', 'profiles_phone_len', 'char_length(phone) <= 30')
  ) as t(tbl, name, expr) loop
    if not exists (select 1 from pg_constraint where conname = c.name) then
      execute format('alter table public.%I add constraint %I check (%s) not valid', c.tbl, c.name, c.expr);
    end if;
  end loop;
end $$;

-- ───────── Make yourself admin ─────────
-- After you sign up on /account with your own email, run this once
-- (replace the email), then open /admin:
--
--   update public.profiles set role = 'admin' where email = 'you@example.com';
