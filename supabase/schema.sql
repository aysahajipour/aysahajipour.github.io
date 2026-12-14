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
  user_id uuid not null references public.profiles (id) on delete cascade,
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  from_admin boolean not null default false,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists order_messages_order_idx on public.order_messages (order_id, created_at);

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

-- Customers create orders as "new", may accept a quote (quoted → in_progress) or cancel;
-- everything else is admin-only. Non-admins are limited to 5 new orders a day (spam).
create or replace function public.guard_order_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then new.updated_at := now(); return new; end if; -- SQL editor / service role
  if tg_op = 'INSERT' then
    if not public.is_admin() then
      if (select count(*) from public.orders where user_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
        raise exception 'rate_limited';
      end if;
      new.user_id := auth.uid();
      new.status := 'new';
      new.quote := '';
      new.admin_note := '';
      new.created_at := now();
    end if;
  elsif not public.is_admin() then
    if new.status <> old.status
       and not (new.status = 'cancelled' and old.status in ('new', 'reviewing', 'quoted'))
       and not (new.status = 'in_progress' and old.status = 'quoted') then
      raise exception 'Not allowed';
    end if;
    new.id := old.id; new.user_id := old.user_id; new.title := old.title; new.project_type := old.project_type;
    new.package := old.package; new.features := old.features; new.budget := old.budget;
    new.timeline := old.timeline; new.details := old.details; new.contact_method := old.contact_method;
    new.quote := old.quote; new.admin_note := old.admin_note; new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists orders_guard on public.orders;
create trigger orders_guard before insert or update on public.orders
  for each row execute function public.guard_order_write();

create or replace function public.guard_message_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and (select count(*) from public.order_messages
      where sender_id = auth.uid() and created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'rate_limited';
  end if;
  new.sender_id := auth.uid();
  new.from_admin := public.is_admin();
  new.created_at := now();
  update public.orders set updated_at = now() where id = new.order_id;
  return new;
end;
$$;
drop trigger if exists order_messages_guard on public.order_messages;
create trigger order_messages_guard before insert on public.order_messages
  for each row execute function public.guard_message_insert();

-- ───────── API access ─────────
-- Newer Supabase projects may not expose new tables to the Data API by default.
-- RLS below decides which rows each user can actually touch.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.orders, public.order_messages to authenticated;
revoke all on public.profiles, public.orders, public.order_messages from anon;
grant execute on function public.is_admin() to authenticated;

-- ───────── Row level security ─────────
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_messages enable row level security;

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

-- ───────── Private admin notes ─────────
-- RLS limits rows, not columns: without this a customer could read the
-- admin's private note on their own order through the public API.
-- Customers get every column except admin_note; admins read notes through
-- admin_order_notes(), which checks is_admin().
revoke select on public.orders from anon, authenticated;
grant select (id, user_id, title, project_type, package, features, budget, timeline, details,
  contact_method, status, quote, created_at, updated_at) on public.orders to authenticated;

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
