-- Update 6: site visit statistics for the admin panel (/admin → «آمار بازدید»).
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again; it deletes no data
-- except visit rows older than 13 months. (schema.sql must have been run before.)
--
-- What is stored, per page view: a random visitor id kept in the visitor's browser, a random id per
-- visit (session), the page path, the referring site's host name only, language, device type and how
-- many seconds the page was actually on screen. No IP address, no cookies, no names or emails.
-- Visitors cannot read this table; they can only add their own page views through track_view() and
-- report time on page through track_time(). Only an admin can read the totals (admin_visit_stats()).

create table if not exists public.page_views (
  id uuid primary key,
  visitor_id uuid not null,
  session_id uuid not null,
  path text not null check (char_length(path) between 1 and 300),
  referrer text check (char_length(referrer) <= 120),
  lang text check (char_length(lang) <= 8),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  active_seconds integer not null default 0 check (active_seconds between 0 and 1800)
);
create index if not exists page_views_created_at_idx on public.page_views (created_at);
create index if not exists page_views_visitor_idx on public.page_views (visitor_id, created_at);
create index if not exists page_views_session_idx on public.page_views (session_id);

alter table public.page_views enable row level security;
-- No policies on purpose: nobody reads or writes the table directly, only through the functions below.
revoke all on public.page_views from anon, authenticated;

-- One page view. The browser makes up p_id so it can later report the time spent on the same view.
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

-- Seconds the page has been on screen so far. Only grows, and never beyond the real time since the
-- view was logged (plus a little slack), so a script cannot inflate it.
create or replace function public.track_time(p_id uuid, p_visitor uuid, p_seconds integer) returns void
language sql security definer set search_path = '' as $$
  update public.page_views
     set active_seconds = greatest(active_seconds, least(coalesce(p_seconds, 0), 1800,
           floor(extract(epoch from now() - created_at))::integer + 5)),
         last_seen_at = now()
   where id = p_id and visitor_id = p_visitor and created_at > now() - interval '1 day';
$$;

revoke all on function public.track_view(uuid, uuid, uuid, text, text, text, text) from public;
revoke all on function public.track_time(uuid, uuid, integer) from public;
grant execute on function public.track_view(uuid, uuid, uuid, text, text, text, text) to anon, authenticated;
grant execute on function public.track_time(uuid, uuid, integer) to anon, authenticated;

-- The owner's own browsers. The admin panel adds the browser it is opened in; their visits, earlier ones too, are left out of
-- the totals. The visits themselves are kept, so removing a row from this table counts them again.
create table if not exists public.own_visitors (
  visitor_id uuid primary key,
  added_at timestamptz not null default now()
);
alter table public.own_visitors enable row level security;
revoke all on public.own_visitors from anon, authenticated;

create or replace function public.admin_own_visitor(p_visitor uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  if p_visitor is null then return; end if;
  insert into public.own_visitors (visitor_id) values (p_visitor) on conflict (visitor_id) do nothing;
end $$;
revoke all on function public.admin_own_visitor(uuid) from public;
revoke all on function public.admin_own_visitor(uuid) from anon;
grant execute on function public.admin_own_visitor(uuid) to authenticated;

-- Totals for the admin panel over the last p_days days (Tehran calendar days, today included).
create or replace function public.admin_visit_stats(p_days integer default 30) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_tz text := 'Asia/Tehran';
  v_today date := (now() at time zone 'Asia/Tehran')::date;
  v_since timestamptz := (((now() at time zone 'Asia/Tehran')::date - (least(greatest(coalesce(p_days, 30), 1), 365) - 1))::timestamp) at time zone 'Asia/Tehran';
  v_result jsonb;
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  delete from public.page_views where created_at < now() - interval '13 months';

  with v as (
    select * from public.page_views pv where created_at >= v_since
       and not exists (select 1 from public.own_visitors o where o.visitor_id = pv.visitor_id)
  ),
  s as (
    select session_id, count(*) as pages, sum(active_seconds) as seconds
      from v group by session_id
  ),
  first_seen as (
    select visitor_id, min(created_at) as first_at from public.page_views
     where visitor_id in (select visitor_id from v) group by visitor_id
  )
  select jsonb_build_object(
    'days', v_days,
    'visitors', (select count(distinct visitor_id) from v),
    'new_visitors', (select count(*) from first_seen where first_at >= v_since),
    'sessions', (select count(*) from s),
    'views', (select count(*) from v),
    'avg_session_seconds', coalesce((select round(avg(seconds)) from s), 0),
    'total_seconds', coalesce((select sum(seconds) from s), 0),
    'pages_per_session', coalesce((select round(avg(pages), 1) from s), 0),
    'bounce_rate', coalesce((select round(100.0 * count(*) filter (where pages = 1) / nullif(count(*), 0)) from s), 0),
    'online_now', (select count(distinct visitor_id) from public.page_views pv
                    where last_seen_at > now() - interval '5 minutes'
                      and not exists (select 1 from public.own_visitors o where o.visitor_id = pv.visitor_id)),
    'own_browsers', (select count(*) from public.own_visitors),
    'today_visitors', (select count(distinct visitor_id) from public.page_views pv
                        where created_at >= (v_today::timestamp at time zone v_tz)
                          and not exists (select 1 from public.own_visitors o where o.visitor_id = pv.visitor_id)),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', d.day::date, 'visitors', coalesce(x.visitors, 0), 'views', coalesce(x.views, 0)) order by d.day)
        from generate_series((v_today - (v_days - 1))::timestamp, v_today::timestamp, interval '1 day') as d(day)
        left join (
          select (created_at at time zone v_tz)::date as day, count(distinct visitor_id) as visitors, count(*) as views
            from v group by 1
        ) x on x.day = d.day::date
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(p order by p.views desc) from (
        select path, count(*) as views, count(distinct visitor_id) as visitors, round(avg(active_seconds)) as avg_seconds
          from v group by path order by count(*) desc limit 15
      ) p
    ), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(r order by r.visitors desc) from (
        select coalesce(referrer, '') as host, count(distinct visitor_id) as visitors
          from v group by 1 order by 2 desc limit 10
      ) r
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(dv order by dv.visitors desc) from (
        select coalesce(device, 'desktop') as device, count(distinct visitor_id) as visitors from v group by 1
      ) dv
    ), '[]'::jsonb),
    'languages', coalesce((
      select jsonb_agg(l order by l.visitors desc) from (
        select coalesce(lang, 'fa') as lang, count(distinct visitor_id) as visitors from v group by 1
      ) l
    ), '[]'::jsonb)
  ) into v_result;
  return v_result;
end $$;

revoke all on function public.admin_visit_stats(integer) from public;
revoke all on function public.admin_visit_stats(integer) from anon;
grant execute on function public.admin_visit_stats(integer) to authenticated;
