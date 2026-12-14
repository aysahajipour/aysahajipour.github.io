import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { PanelError, type Backend, type Message, type Order, type Profile, type ProfileWithCount } from "./types";

const errorText: Record<string, string> = {
  "Invalid login credentials": "ایمیل یا رمز عبور درست نیست.",
  "Email not confirmed": "ایمیلت هنوز تأیید نشده؛ لینک تأیید را در صندوق ایمیل بزن.",
  "User already registered": "با این ایمیل قبلاً ثبت‌نام شده است. وارد شو یا رمز را بازیابی کن.",
};

function fail(error: { message: string } | null): void {
  if (!error) return;
  const known = Object.entries(errorText).find(([k]) => error.message.includes(k));
  if (known) throw new PanelError(known[1]);
  if (/rate limit/i.test(error.message)) throw new PanelError("تعداد درخواست‌ها زیاد بود؛ چند دقیقهٔ دیگر دوباره امتحان کن.");
  if (/password/i.test(error.message)) throw new PanelError("رمز عبور باید دست‌کم ۸ نویسه باشد.");
  if (/fetch|network/i.test(error.message)) throw new PanelError("اتصال به سرور برقرار نشد. اینترنت را بررسی کن و دوباره تلاش کن.");
  throw new PanelError(error.message);
}

/** Every order column a customer may read; admin_note is private (see schema.sql). */
const ORDER_COLUMNS = "id,user_id,title,project_type,package,features,budget,timeline,details,contact_method,status,quote,created_at,updated_at";
const withEmptyNote = (rows: unknown[] | null) => (rows ?? []).map(r => ({ ...(r as Order), admin_note: "" }));

export function createSupabaseBackend(url: string, key: string, accountUrl: string): Backend {
  // PKCE returns with ?code= instead of a #access_token hash, which the panels use for their own views.
  const sb: SupabaseClient = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" } });

  async function uid() {
    const { data } = await sb.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new PanelError("لطفاً دوباره وارد شو.");
    return id;
  }

  return {
    mode: "supabase",
    async getProfile() {
      const { data } = await sb.auth.getSession();
      const user = data.session?.user;
      if (!user) return null;
      const res = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
      fail(res.error);
      return (res.data as Profile | null) ?? { id: user.id, email: user.email ?? "", full_name: "", phone: "", role: "customer", created_at: user.created_at };
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange(() => cb());
      return () => data.subscription.unsubscribe();
    },
    async signUp({ email, password, full_name, phone }) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name, phone }, emailRedirectTo: accountUrl } });
      fail(error);
      return { needsConfirm: !data.session };
    },
    async signIn(email, password) { fail((await sb.auth.signInWithPassword({ email, password })).error); },
    async signInWithGoogle() {
      fail((await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}${window.location.pathname}`, queryParams: { prompt: "select_account" } } })).error);
    },
    async signOut() { fail((await sb.auth.signOut()).error); },
    async requestPasswordReset(email) { fail((await sb.auth.resetPasswordForEmail(email, { redirectTo: `${accountUrl}?tab=profile` })).error); },
    async updatePassword(password) { fail((await sb.auth.updateUser({ password })).error); },
    async updateProfile(patch) { fail((await sb.from("profiles").update(patch).eq("id", await uid())).error); },

    async myOrders() {
      const res = await sb.from("orders").select(ORDER_COLUMNS).eq("user_id", await uid()).order("created_at", { ascending: false });
      fail(res.error);
      return withEmptyNote(res.data);
    },
    async createOrder(order) {
      const res = await sb.from("orders").insert({ ...order, user_id: await uid() }).select(ORDER_COLUMNS).single();
      fail(res.error);
      return withEmptyNote([res.data])[0];
    },
    async cancelOrder(id) { fail((await sb.from("orders").update({ status: "cancelled" }).eq("id", id)).error); },
    async messages(orderId) {
      const res = await sb.from("order_messages").select("*").eq("order_id", orderId).order("created_at");
      fail(res.error);
      return (res.data ?? []) as Message[];
    },
    async sendMessage(orderId, body) {
      fail((await sb.from("order_messages").insert({ order_id: orderId, body, sender_id: await uid() })).error);
    },

    async adminOrders() {
      const [res, notes] = await Promise.all([
        sb.from("orders").select(`${ORDER_COLUMNS}, customer:profiles(full_name,email,phone)`).order("created_at", { ascending: false }),
        sb.rpc("admin_order_notes"),
      ]);
      fail(res.error);
      fail(notes.error);
      const noteById = new Map(((notes.data ?? []) as { id: string; admin_note: string }[]).map(n => [n.id, n.admin_note]));
      return withEmptyNote(res.data).map(o => ({ ...o, admin_note: noteById.get(o.id) ?? "" }));
    },
    async adminUpdateOrder(id, patch) { fail((await sb.from("orders").update(patch).eq("id", id)).error); },
    async adminUsers() {
      // orders(count) needs table-wide SELECT, which schema.sql withholds (admin_note is column-protected),
      // so count from the user_id column instead.
      const [res, owners] = await Promise.all([
        sb.from("profiles").select("*").order("created_at", { ascending: false }),
        sb.from("orders").select("user_id"),
      ]);
      fail(res.error); fail(owners.error);
      const counts = new Map<string, number>();
      for (const o of (owners.data ?? []) as { user_id: string }[]) counts.set(o.user_id, (counts.get(o.user_id) ?? 0) + 1);
      return ((res.data ?? []) as Profile[]).map(profile => ({ ...profile, order_count: counts.get(profile.id) ?? 0 }) as ProfileWithCount);
    },
    async adminSetRole(userId, role) { fail((await sb.from("profiles").update({ role }).eq("id", userId)).error); },
  };
}
