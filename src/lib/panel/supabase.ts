import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LANG, to } from "@/i18n/edition";
import { AFTER_LOGIN_KEY, AUTH_LANG_KEY, RECOVERY_KEY } from "./keys";
import { looksLikePhone, PanelError, type Backend, type DemoDesign, type VisitStats, type Lead, type Message, type Order, type Profile, type ProfileWithCount } from "./types";

const errorText: Record<string, string> = {
  "Invalid login credentials": "ایمیل یا رمز عبور درست نیست.",
  "Email not confirmed": "ایمیلت هنوز تأیید نشده؛ لینک تأیید را در صندوق ایمیل بزن.",
  "User already registered": "با این ایمیل قبلاً ثبت‌نام شده است. وارد شو یا رمز را بازیابی کن.",
  "should be different from the old": "رمز تازه باید با رمز قبلی فرق داشته باشد.",
  "Password is known to be weak": "این رمز در فهرست رمزهای لو رفته است؛ رمز دیگری انتخاب کن.",
  "Signups not allowed": "ثبت‌نام فعلاً بسته است. از واتساپ پیام بده.",
  "Email address is invalid": "این ایمیل معتبر نیست.",
  "invalid format": "این ایمیل معتبر نیست.",
  "rate_limited": "تعداد سفارش یا پیام‌ها در این مدت زیاد بود؛ کمی بعد دوباره امتحان کن یا از واتساپ پیام بده.",
  "Not allowed": "این تغییر مجاز نیست. صفحه را دوباره بارگذاری کن.",
  "violates check constraint": "یکی از فیلدها خیلی طولانی یا نامعتبر است.",
  "captcha": "تأیید «ربات نیستم» انجام نشد یا منقضی شد؛ دوباره تیک بزن و ادامه بده.",
  "JWT expired": "نشستت تمام شده؛ لطفاً دوباره وارد شو.",
  "quote_required": "برای وضعیت «پیش‌فاکتور» اول متن برآورد زمان و هزینه را بنویس.",
  "order_closed": "این سفارش بسته شده است و دیگر نمی‌شود برایش پیام فرستاد. اگر کار تازه‌ای داری سفارش جدید ثبت کن یا از واتساپ پیام بده.",
  "stale": "این سفارش در این فاصله تغییر کرده است (مثلاً برآورد عوض شده). صفحه را به‌روز کن، برآورد تازه را ببین و دوباره تأیید کن.",
  "You cannot remove your own admin role": "نمی‌توانی دسترسی مدیریت خودت را برداری.",
};

/** Supabase Auth error codes (more stable than their English messages). */
const authCodeText: Record<string, string> = {
  reauthentication_needed: "برای تغییر رمز باید دوباره وارد شوی: خارج شو، دوباره وارد شو و بعد رمز را عوض کن.",
  same_password: "رمز تازه باید با رمز قبلی فرق داشته باشد.",
  over_email_send_rate_limit: "ایمیل‌های زیادی در این مدت فرستاده شد؛ کمی بعد (حدود یک ساعت) دوباره امتحان کن.",
  over_request_rate_limit: "تعداد درخواست‌ها زیاد بود؛ چند دقیقهٔ دیگر دوباره امتحان کن.",
  email_not_confirmed: "ایمیلت هنوز تأیید نشده؛ لینک تأیید را در صندوق ایمیل بزن.",
  weak_password: "این رمز ضعیف یا لو رفته است؛ رمز دیگری انتخاب کن.",
  user_already_exists: "با این ایمیل قبلاً ثبت‌نام شده است. وارد شو یا رمز را بازیابی کن.",
  email_exists: "با این ایمیل قبلاً ثبت‌نام شده است. وارد شو یا رمز را بازیابی کن.",
  session_expired: "نشستت تمام شده؛ لطفاً دوباره وارد شو.",
  captcha_failed: "تأیید «ربات نیستم» انجام نشد یا منقضی شد؛ دوباره تیک بزن و ادامه بده.",
};

type ApiError = { message: string; code?: string } | null;

function fail(error: ApiError): void {
  if (!error) return;
  const code = error.code === "email_not_confirmed" || error.message.includes("Email not confirmed") ? "email_not_confirmed"
    : error.message.includes("stale") ? "stale" : undefined;
  if (error.code && authCodeText[error.code]) throw new PanelError(authCodeText[error.code], code);
  const known = Object.entries(errorText).find(([k]) => error.message.includes(k));
  if (known) throw new PanelError(known[1], code);
  if (/email rate limit/i.test(error.message)) throw new PanelError(authCodeText.over_email_send_rate_limit);
  if (/reauthenticat/i.test(error.message)) throw new PanelError(authCodeText.reauthentication_needed);
  if (/rate limit/i.test(error.message)) throw new PanelError("تعداد درخواست‌ها زیاد بود؛ چند دقیقهٔ دیگر دوباره امتحان کن.");
  if (/password.*(at least|characters|length)/i.test(error.message)) throw new PanelError("رمز عبور باید دست‌کم ۸ حرف باشد.");
  if (/fetch|network/i.test(error.message)) throw new PanelError("اتصال به سرور برقرار نشد. اینترنت را بررسی کن و دوباره تلاش کن.");
  console.warn("[panel]", error.message);
  throw new PanelError("خطایی پیش آمد. دوباره تلاش کن و اگر تکرار شد از واتساپ خبر بده.");
}

/** Every order column a customer may read; admin_note is private (see schema.sql). */
const ORDER_COLUMNS = "id,user_id,title,project_type,package,features,budget,timeline,details,contact_method,status,quote,accepted_quote,accepted_at,created_at,updated_at,last_activity_at";
/** Columns of a database that has not run the latest schema.sql yet, so the panels keep working meanwhile. */
const LEGACY_COLUMNS = "id,user_id,title,project_type,package,features,budget,timeline,details,contact_method,status,quote,created_at,updated_at";
/** Postgres "undefined column" / PostgREST "function not found": the database is on an older schema.sql. */
const isOldSchema = (error: ApiError) => Boolean(error && (error.code === "42703" || error.code === "PGRST202" || error.code === "42P01" || error.code === "PGRST205"));
const normalize = (rows: unknown[] | null): Order[] => (rows ?? []).map(r => {
  const o = r as Partial<Order> & Order;
  return { ...o, admin_note: "", accepted_quote: o.accepted_quote ?? "", accepted_at: o.accepted_at ?? null, last_activity_at: o.last_activity_at ?? o.updated_at };
});

/** A connection that hangs is given up after a while, so a form says so instead of waiting forever.
 *  An AbortError, because the client would try any other failure three more times. */
const PATIENCE = 25000;
const patientFetch: typeof fetch = async (input, init) => {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), PATIENCE);
  const outer = init?.signal;
  if (outer?.aborted) stop.abort(); else outer?.addEventListener("abort", () => stop.abort(), { once: true });
  try { return await fetch(input, { ...init, signal: stop.signal }); }
  catch (e) { throw stop.signal.aborted && !outer?.aborted ? new DOMException("Failed to fetch", "AbortError") : e; }
  finally { clearTimeout(timer); }
};

/** Passes a CAPTCHA answer to Supabase Auth only when there is one (see turnstileSiteKey). */
const captcha = (captchaToken?: string) => (captchaToken ? { captchaToken } : {});

export function createSupabaseBackend(url: string, key: string, accountUrl: string): Backend {
  // PKCE returns with ?code= instead of a #access_token hash, which the panels use for their own views.
  const sb: SupabaseClient = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" }, global: { fetch: patientFetch } });
  // Subscribe now, before the client finishes exchanging ?code=, so a PASSWORD_RECOVERY event is never missed.
  let recovery = false;
  /** Called before the visitor leaves for their mailbox or Google. */
  const comeBack = () => { try { localStorage.setItem(AUTH_LANG_KEY, LANG); } catch { /* storage blocked: back to the Persian page */ } };
  try { recovery = sessionStorage.getItem(RECOVERY_KEY) === "1"; } catch { /* storage blocked */ }
  sb.auth.onAuthStateChange(event => {
    if (event === "PASSWORD_RECOVERY") { recovery = true; try { sessionStorage.setItem(RECOVERY_KEY, "1"); } catch { /* ignore */ } }
    if (event === "SIGNED_OUT") { recovery = false; try { sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ } }
  });

  /** Supabase answers at most 1000 rows at a time; read on until a page comes back short. */
  async function allRows(page: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: ApiError }>) {
    const rows: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const res = await page(from, from + 999);
      if (res.error) return { data: null, error: res.error };
      rows.push(...(res.data ?? []));
      if ((res.data?.length ?? 0) < 1000) return { data: rows, error: null };
    }
  }

  async function uid() {
    const { data } = await sb.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new PanelError("لطفاً دوباره وارد شو.");
    return id;
  }

  return {
    mode: "supabase",
    async getProfile() {
      const { data, error } = await sb.auth.getSession();
      // A session that could not be refreshed because the network is down is not a sign-out.
      if (error && !data.session && error.name === "AuthRetryableFetchError") throw new PanelError("اتصال به سرور برقرار نشد. اینترنت را بررسی کن و دوباره تلاش کن.");
      const user = data.session?.user;
      if (!user) return null;
      const res = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
      fail(res.error);
      const row = (res.data as Profile | null) ?? { id: user.id, email: user.email ?? "", full_name: "", phone: "", role: "customer", created_at: user.created_at };
      return { ...row, sms_ok: row.sms_ok ?? Boolean(user.user_metadata?.sms_ok) };
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange(() => cb());
      return () => data.subscription.unsubscribe();
    },
    async signUp({ email, password, full_name, phone, sms_ok, captchaToken }) {
      comeBack();
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name, phone, sms_ok }, emailRedirectTo: accountUrl, ...captcha(captchaToken) } });
      fail(error);
      // With "Confirm email" on, Supabase answers an existing address with a fake user that has no
      // identities (so addresses cannot be probed) and sends no email: say so instead of "check your inbox".
      if (data.user && data.user.identities?.length === 0) throw new PanelError(errorText["User already registered"], "user_exists");
      return { needsConfirm: !data.session };
    },
    async signIn(login, password, captchaToken) {
      let email = login.trim();
      if (looksLikePhone(email)) {
        const res = await sb.rpc("email_for_phone_login", { p_phone: email, p_password: password });
        if (isOldSchema(res.error)) throw new PanelError("ورود با شماره هنوز فعال نشده است؛ فعلاً با ایمیل وارد شو.");
        if (res.error?.message.includes("rate_limited")) throw new PanelError("با این شماره زیاد تلاش شده است؛ یک ربع دیگر دوباره امتحان کن یا با ایمیل وارد شو.");
        fail(res.error);
        if (!res.data) throw new PanelError("شماره یا رمز عبور درست نیست. اگر مطمئنی درست است، با ایمیل وارد شو.");
        email = res.data as string;
      }
      fail((await sb.auth.signInWithPassword({ email, password, options: captcha(captchaToken) })).error);
    },
    async resendConfirmation(email, captchaToken) { comeBack(); fail((await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: accountUrl, ...captcha(captchaToken) } })).error); },
    isRecovery: () => recovery,
    endRecovery() { recovery = false; try { sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ } },
    async signInWithGoogle() {
      comeBack();
      // Always come back to /account/ (the one redirect URL that must be allow-listed in Supabase);
      // the account panel then forwards admins who started on /admin/ back there.
      try { if (window.location.pathname.startsWith(to("/admin"))) sessionStorage.setItem(AFTER_LOGIN_KEY, to("/admin/")); } catch { /* ignore */ }
      fail((await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: accountUrl, queryParams: { prompt: "select_account" } } })).error);
    },
    async signOut() {
      // The sample sites this browser kept (src/lib/warmDemo.ts) are for signed-in visitors.
      try { await caches.delete("sample-sites"); } catch { /* no storage */ }
      const { error } = await sb.auth.signOut();
      // If the server can't be reached, still forget the session on this device.
      if (error) await sb.auth.signOut({ scope: "local" });
    },
    async requestPasswordReset(email, captchaToken) { comeBack(); fail((await sb.auth.resetPasswordForEmail(email, { redirectTo: accountUrl, ...captcha(captchaToken) })).error); },
    async updatePassword(password) { fail((await sb.auth.updateUser({ password })).error); },
    async updateProfile({ sms_ok, ...patch }) {
      fail((await sb.from("profiles").update(patch).eq("id", await uid())).error);
      // Also in the sign-in itself: the pages read the number from the stored session (hasPhone in demoAccess.ts), and the
      // database copies the consent from here into the profile (2026-12-29-sms-consent.sql).
      if (patch.phone !== undefined || sms_ok !== undefined) fail((await sb.auth.updateUser({ data: { ...(patch.phone !== undefined && { phone: patch.phone }), ...(sms_ok !== undefined && { sms_ok }) } })).error);
    },

    async myOrders() {
      const me = await uid();
      const list = (columns: string) => sb.from("orders").select(columns).eq("user_id", me).order("created_at", { ascending: false });
      let res = await list(ORDER_COLUMNS);
      if (isOldSchema(res.error)) res = await list(LEGACY_COLUMNS);
      fail(res.error);
      return normalize(res.data);
    },
    async createOrder(order) {
      const me = await uid();
      const insert = (columns: string) => sb.from("orders").insert({ ...order, user_id: me }).select(columns).single();
      let res = await insert(ORDER_COLUMNS);
      if (isOldSchema(res.error)) res = await insert(LEGACY_COLUMNS);
      fail(res.error);
      return normalize([res.data])[0];
    },
    async cancelOrder(id) { fail((await sb.from("orders").update({ status: "cancelled" }).eq("id", id)).error); },
    async acceptQuote(id, seen) {
      const { error } = await sb.rpc("accept_quote", { p_id: id, p_quote: seen.quote });
      if (!isOldSchema(error)) return fail(error);
      // The previous schema.sql had accept_quote(p_id, p_seen updated_at).
      const prev = await sb.rpc("accept_quote", { p_id: id, p_seen: seen.updated_at });
      if (!isOldSchema(prev.error)) return fail(prev.error);
      // Older schema.sql without accept_quote(): the row trigger still allows quoted → in_progress.
      const res = await sb.from("orders").update({ status: "in_progress" }).eq("id", id).eq("status", "quoted").eq("quote", seen.quote).select("id");
      fail(res.error);
      if (!res.data?.length) throw new PanelError(errorText.stale, "stale");
    },
    async messages(orderId) {
      const res = await sb.from("order_messages").select("*").eq("order_id", orderId).order("created_at");
      fail(res.error);
      return (res.data ?? []) as Message[];
    },
    async sendMessage(orderId, body) {
      fail((await sb.from("order_messages").insert({ order_id: orderId, body, sender_id: await uid() })).error);
    },
    async markRead(orderId) {
      // read_at is set by the database (see schema.sql), so every upsert stamps "now".
      const { error } = await sb.from("order_reads").upsert({ order_id: orderId, user_id: await uid() }, { onConflict: "order_id,user_id" });
      if (!isOldSchema(error)) fail(error);
    },
    async reads() {
      const res = await sb.from("order_reads").select("order_id,read_at").eq("user_id", await uid());
      if (isOldSchema(res.error)) return new Map();
      fail(res.error);
      return new Map(((res.data ?? []) as { order_id: string; read_at: string }[]).map(r => [r.order_id, r.read_at]));
    },

    async saveDesign(design) {
      const res = await sb.from("demo_designs").upsert({ ...design, user_id: await uid() }, { onConflict: "user_id,business" });
      if (!isOldSchema(res.error)) fail(res.error);
    },
    async myDesigns() {
      const res = await sb.from("demo_designs").select("*").eq("user_id", await uid()).order("updated_at", { ascending: false });
      if (isOldSchema(res.error)) return [];
      fail(res.error);
      return (res.data ?? []) as DemoDesign[];
    },
    async adminDesigns() {
      const res = await allRows((from, to) => sb.from("demo_designs").select("*, customer:profiles(full_name,email,phone)").order("updated_at", { ascending: false }).order("user_id").order("business").range(from, to));
      if (isOldSchema(res.error)) return [];
      fail(res.error);
      return (res.data ?? []) as DemoDesign[];
    },

    async adminOrders() {
      // Name the foreign key: order_reads is a second path from orders to profiles, and an
      // unnamed embed would fail as ambiguous (PGRST201).
      const list = (columns: string) => allRows((from, to) => sb.from("orders").select(`${columns}, customer:profiles!orders_user_id_fkey(full_name,email,phone)`).order("created_at", { ascending: false }).order("id").range(from, to));
      const [first, notes] = await Promise.all([list(ORDER_COLUMNS), sb.rpc("admin_order_notes")]);
      const res = isOldSchema(first.error) ? await list(LEGACY_COLUMNS) : first;
      fail(res.error);
      // A database without admin_order_notes() still lists its orders, just without private notes.
      if (!isOldSchema(notes.error)) fail(notes.error);
      const noteById = new Map(((notes.data ?? []) as { id: string; admin_note: string }[]).map(n => [n.id, n.admin_note]));
      return normalize(res.data).map(o => ({ ...o, admin_note: noteById.get(o.id) ?? "" }));
    },
    async adminUpdateOrder(id, patch, expectedUpdatedAt) {
      let query = sb.from("orders").update(patch).eq("id", id);
      if (expectedUpdatedAt) query = query.eq("updated_at", expectedUpdatedAt);
      const res = await query.select("id");
      fail(res.error);
      if (!res.data?.length) throw new PanelError("این سفارش در این فاصله تغییر کرده است (مثلاً مشتری پیام داده یا لغو کرده). صفحه را به‌روز کن و دوباره ذخیره کن.", "stale");
    },
    async adminUsers() {
      // orders(count) needs table-wide SELECT, which schema.sql withholds (admin_note is column-protected),
      // so count from the user_id column instead.
      const [res, owners] = await Promise.all([
        allRows((from, to) => sb.from("profiles").select("*").order("created_at", { ascending: false }).order("id").range(from, to)),
        allRows((from, to) => sb.from("orders").select("user_id").order("id").range(from, to)),
      ]);
      fail(res.error); fail(owners.error);
      const counts = new Map<string, number>();
      for (const o of (owners.data ?? []) as { user_id: string | null }[]) if (o.user_id) counts.set(o.user_id, (counts.get(o.user_id) ?? 0) + 1);
      return ((res.data ?? []) as Profile[]).map(profile => ({ ...profile, order_count: counts.get(profile.id) ?? 0 }) as ProfileWithCount);
    },
    async adminSetRole(userId, role) { fail((await sb.from("profiles").update({ role }).eq("id", userId)).error); },
    async adminLeads() {
      const res = await allRows((from, to) => sb.from("leads").select("*").order("created_at", { ascending: false }).order("id").range(from, to));
      if (isOldSchema(res.error)) return null;
      fail(res.error);
      return (res.data ?? []) as Lead[];
    },
    async adminSetLeadStatus(id, status) { fail((await sb.from("leads").update({ status }).eq("id", id)).error); },
    async adminDeleteLead(id) { fail((await sb.from("leads").delete().eq("id", id)).error); },
    async adminVisitStats(days) {
      const { data, error } = await sb.rpc("admin_visit_stats", { p_days: days });
      if (isOldSchema(error)) return null;
      fail(error);
      return data as VisitStats;
    },
    async adminOwnVisitor(visitorId) {
      const { error } = await sb.rpc("admin_own_visitor", { p_visitor: visitorId });
      if (!isOldSchema(error)) fail(error);
    },
  };
}
