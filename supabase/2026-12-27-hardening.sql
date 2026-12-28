-- Security and reliability update, 2026-12-27.
-- Run once in Supabase: SQL Editor → New query → paste → Run. It deletes no orders, users or designs.
-- After supabase/2026-12-27b-phone-login-limit.sql do not run this one again: it would bring back email_for_phone_login
-- without the limit per visitor.
-- For a database that already has leads.sql, phone-login-and-designs.sql and visit-stats.sql. Those files contain the
-- same changes, so a new database does not need this one.

-- ───────── 1. Order form: a bot can no longer block everyone's orders, and corrected orders are kept ─────────
-- Requests per visitor, for the limit below. Only a one-way hash of the IP address is kept, for one day. No API access.
create table if not exists public.lead_hits (
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists lead_hits_ip_at on public.lead_hits (ip, at);
alter table public.lead_hits enable row level security;
revoke all on public.lead_hits from anon, authenticated;

create or replace function public.submit_lead(p_name text, p_contact text, p_goal text,
  p_project_type text default '', p_package text default '', p_message text default '', p_lang text default 'fa')
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_contact text := btrim(coalesce(p_contact, ''));
  v_goal text := btrim(coalesce(p_goal, ''));
  v_message text := left(coalesce(p_message, ''), 6000);
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := md5(coalesce(v_headers->>'cf-connecting-ip', split_part(v_headers->>'x-forwarded-for', ',', 1), 'unknown'));
begin
  -- One at a time, so parallel requests cannot slip past the counts below.
  perform pg_advisory_xact_lock(hashtext('public.submit_lead'));
  -- A double click, or a retry after a slow answer, is the same request. Changed details are a new one.
  if exists (select 1 from public.leads where contact = v_contact and goal = v_goal and message = v_message
             and created_at > now() - interval '1 day') then return true; end if;
  delete from public.lead_hits where at < now() - interval '1 day';
  -- The limit is per visitor; the one for the whole site is high enough that a single sender cannot use it up for others.
  if (select count(*) from public.lead_hits where ip = v_ip and at > now() - interval '1 hour') >= 15
     or (select count(*) from public.leads where contact = v_contact and created_at > now() - interval '1 day') >= 5
     or (select count(*) from public.leads where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'rate_limited';
  end if;
  insert into public.lead_hits (ip) values (v_ip);
  insert into public.leads (name, contact, goal, project_type, package, message, lang)
  values (btrim(coalesce(p_name, '')), v_contact, v_goal, left(coalesce(p_project_type, ''), 80),
          left(coalesce(p_package, ''), 80), v_message, left(coalesce(p_lang, 'fa'), 8));
  return true;
end $$;
revoke all on function public.submit_lead(text, text, text, text, text, text, text) from public;
grant execute on function public.submit_lead(text, text, text, text, text, text, text) to anon, authenticated;

-- ───────── 2. Sign-in with a phone number: faster, no guessing in parallel, not for admins ─────────
create or replace function public.email_for_phone_login(p_phone text, p_password text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_phone text := public.normalize_phone(left(p_phone, 40));
  v_row record;
  v_seen boolean := false;
begin
  if char_length(v_phone) not between 10 and 15 or char_length(coalesce(p_password, '')) not between 8 and 72 then return null; end if;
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

-- ───────── 3. Visit statistics: a flood of fake visits is ignored ─────────
create or replace function public.track_view(p_id uuid, p_visitor uuid, p_session uuid, p_path text,
  p_referrer text default null, p_lang text default null, p_device text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_path text := left(coalesce(nullif(trim(p_path), ''), '/'), 300);
  v_ref text := nullif(left(lower(trim(coalesce(p_referrer, ''))), 120), '');
begin
  if p_id is null or p_visitor is null or p_session is null then return; end if;
  -- Spam guard: one browser can log at most 300 page views a day; beyond that they are ignored.
  if (select count(*) from public.page_views
      where visitor_id = p_visitor and created_at > now() - interval '1 day') >= 300 then return; end if;
  -- The browser id is made up by the visitor, so there is also a limit for the whole site, and only real-looking paths count.
  if (select count(*) from (select 1 from public.page_views where created_at > now() - interval '1 hour' limit 3000) q) >= 3000 then return; end if;
  if v_path !~ '^/[A-Za-z0-9/_.-]*$' then return; end if;
  insert into public.page_views (id, visitor_id, session_id, path, referrer, lang, device)
  values (p_id, p_visitor, p_session, v_path, v_ref, left(p_lang, 8),
          case when p_device in ('mobile', 'tablet', 'desktop') then p_device end)
  on conflict (id) do nothing;
end $$;

-- ───────── 4. Saved designs: only known business types and plain text ─────────
-- Only the builder's own business types, and only plain text values, so a saved design can never break a list that shows it.
-- "not valid": rows saved earlier are left alone; new ones are checked.
alter table public.demo_designs drop constraint if exists demo_designs_business_known;
alter table public.demo_designs add constraint demo_designs_business_known
  check (business in ('restaurant', 'clinic', 'shop', 'realestate', 'hotel', 'fitness', 'beauty', 'law', 'interior', 'education')) not valid;
alter table public.demo_designs drop constraint if exists demo_designs_settings_flat;
alter table public.demo_designs add constraint demo_designs_settings_flat
  check (jsonb_typeof(settings) = 'object' and not jsonb_path_exists(settings, '$.* ? (@.type() != "string")')) not valid;
