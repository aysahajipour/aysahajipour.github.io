-- Optional: instant Telegram message to the admin for every new order, every
-- customer message, and when a customer accepts a quote or cancels an order,
-- so no lead waits. Run AFTER schema.sql (safe to run again).
--
-- 1. In Telegram, message @BotFather → /newbot → copy the bot token.
-- 2. Send any message to your new bot, then open
--    https://api.telegram.org/bot<TOKEN>/getUpdates and copy "chat":{"id": …}.
-- 3. Supabase → SQL Editor: run the two lines below once with your values
--    (they are stored encrypted in Supabase Vault, never in the site):
--
--    select vault.create_secret('<TOKEN>', 'telegram_bot_token');
--    select vault.create_secret('<CHAT_ID>', 'telegram_chat_id');
--
-- 4. Run this whole file. To stop notifications: drop the three triggers at the end.

create extension if not exists pg_net;

create or replace function public.notify_admin_telegram() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  token text;
  chat text;
  msg text;
  who text;
begin
  select decrypted_secret into token from vault.decrypted_secrets where name = 'telegram_bot_token';
  select decrypted_secret into chat from vault.decrypted_secrets where name = 'telegram_chat_id';
  if token is null or chat is null then return new; end if;

  if tg_table_name = 'orders' and tg_op = 'UPDATE' then
    -- Only what the customer did themselves; the admin already knows their own changes.
    if auth.uid() is null or public.is_admin() or new.status is not distinct from old.status then return new; end if;
    select coalesce(nullif(full_name, ''), email) into who from public.profiles where id = new.user_id;
    if new.status = 'in_progress' and old.status = 'quoted' then
      msg := '✅ برآورد تأیید شد: ' || new.title || E'\n' || coalesce(who, '') || E'\n' || left(coalesce(nullif(new.accepted_quote, ''), new.quote), 300);
    elsif new.status = 'cancelled' then
      msg := '❌ سفارش را مشتری لغو کرد: ' || new.title || E'\n' || coalesce(who, '');
    else
      return new;
    end if;
    msg := msg || E'\nhttps://aysahajipour.github.io/admin/#order/' || new.id;
  elsif tg_table_name = 'orders' then
    select coalesce(nullif(full_name, ''), email) || coalesce(' · ' || nullif(phone, ''), '') into who
      from public.profiles where id = new.user_id;
    msg := '🆕 سفارش تازه: ' || new.title || E'\n' || coalesce(who, '') || E'\n'
        || coalesce(nullif(new.project_type, ''), '') || ' · ' || coalesce(nullif(new.budget, ''), '—')
        || E'\nhttps://aysahajipour.github.io/admin/#order/' || new.id;
  else
    if new.from_admin then return new; end if; -- only customer messages
    select coalesce(nullif(p.full_name, ''), p.email) into who from public.profiles p where p.id = new.sender_id;
    msg := '💬 پیام از ' || coalesce(who, 'مشتری') || ':' || E'\n' || left(new.body, 500)
        || E'\nhttps://aysahajipour.github.io/admin/#order/' || new.order_id;
  end if;

  perform net.http_post(
    url := 'https://api.telegram.org/bot' || token || '/sendMessage',
    body := jsonb_build_object('chat_id', chat, 'text', msg, 'disable_web_page_preview', true),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
exception when others then
  return new; -- a notification problem must never block an order
end;
$$;
revoke all on function public.notify_admin_telegram() from public, anon, authenticated;

drop trigger if exists orders_notify_telegram on public.orders;
create trigger orders_notify_telegram after insert on public.orders
  for each row execute function public.notify_admin_telegram();

drop trigger if exists orders_status_notify_telegram on public.orders;
create trigger orders_status_notify_telegram after update of status on public.orders
  for each row when (old.status is distinct from new.status)
  execute function public.notify_admin_telegram();

drop trigger if exists messages_notify_telegram on public.order_messages;
create trigger messages_notify_telegram after insert on public.order_messages
  for each row execute function public.notify_admin_telegram();
