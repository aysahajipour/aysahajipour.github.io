-- Security update, 2026-12-27 (second file): sign-in with a phone number gets a limit per visitor.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again; it deletes no users, orders or designs.
-- Run it after 2026-12-27-hardening.sql. phone-login-and-designs.sql contains the same change, so a new database does not need it.
-- The site works with or without it; nothing on the site has to change.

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
