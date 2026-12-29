-- Update: the owner's own visits are left out of the statistics (/admin → «آمار بازدید»), earlier ones too.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again; it deletes no visits of the last 13 months.
-- For a database that already has visit-stats.sql, which now contains the same code.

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
