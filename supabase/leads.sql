-- Update 7: project requests sent straight from the site's order form (no account, no WhatsApp).
-- They show up in /admin → «درخواست‌های سایت», and in Telegram if notify-telegram.sql is set up.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again; it deletes nothing.
-- (schema.sql must have been run before: this file uses public.is_admin().)
--
-- Visitors cannot read or write the table directly. They can only add a request through submit_lead(),
-- which checks lengths and limits the number of requests. Only an admin can read, mark or delete them.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 70),
  contact text not null check (char_length(contact) between 5 and 100),
  project_type text not null default '' check (char_length(project_type) <= 80),
  package text not null default '' check (char_length(package) <= 80),
  goal text not null check (char_length(goal) between 10 and 500),
  message text not null default '' check (char_length(message) <= 6000),
  lang text not null default 'fa' check (char_length(lang) <= 8),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists leads_created_at_idx on public.leads (created_at desc);

alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, delete on public.leads to authenticated;
grant update (status) on public.leads to authenticated;

drop policy if exists "leads admin read" on public.leads;
create policy "leads admin read" on public.leads for select to authenticated using ((select public.is_admin()));
drop policy if exists "leads admin update" on public.leads;
create policy "leads admin update" on public.leads for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "leads admin delete" on public.leads;
create policy "leads admin delete" on public.leads for delete to authenticated using ((select public.is_admin()));

-- Requests per visitor, for the limit below. Only a one-way hash of the IP address is kept, for one day. No API access.
create table if not exists public.lead_hits (
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists lead_hits_ip_at on public.lead_hits (ip, at);
alter table public.lead_hits enable row level security;
revoke all on public.lead_hits from anon, authenticated;

-- Returns true only when the request is stored (or the same one already was); the form then tells the
-- visitor it arrived. On any error the form offers WhatsApp, email and phone instead.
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

-- Telegram message for every new request. Does nothing until the bot token and chat id from
-- notify-telegram.sql are saved, and a notification problem never blocks a request.
create or replace function public.notify_lead_telegram() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  token text;
  chat text;
begin
  select decrypted_secret into token from vault.decrypted_secrets where name = 'telegram_bot_token';
  select decrypted_secret into chat from vault.decrypted_secrets where name = 'telegram_chat_id';
  if token is null or chat is null then return new; end if;
  perform net.http_post(
    url := 'https://api.telegram.org/bot' || token || '/sendMessage',
    body := jsonb_build_object('chat_id', chat, 'disable_web_page_preview', true,
      'text', '📩 درخواست تازه از سایت: ' || new.name || E'\n' || new.contact || E'\n'
        || new.project_type || case when new.package <> '' then ' · ' || new.package else '' end
        || E'\n' || new.goal || E'\nhttps://aysahajipour.github.io/admin/#leads'),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
exception when others then
  return new;
end $$;
revoke all on function public.notify_lead_telegram() from public, anon, authenticated;
drop trigger if exists leads_notify_telegram on public.leads;
create trigger leads_notify_telegram after insert on public.leads
  for each row execute function public.notify_lead_telegram();
