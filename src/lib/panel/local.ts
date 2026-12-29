/**
 * Demo backend kept in this browser's localStorage. It lets the panels work
 * before a real backend is connected; nothing leaves the visitor's device.
 */
import { looksLikePhone, PanelError, type AdminOrderPatch, type Backend, type DemoDesign, type Message, type Order, type Profile } from "./types";

type Account = Profile & { password: string };
/** reads: account id → order id → when that account last opened the order. */
type Db = { accounts: Account[]; orders: Order[]; messages: Message[]; session: string | null; reads?: Record<string, Record<string, string>>; designs?: DemoDesign[] };

const KEY = "aysa-panel-demo-v1";
export const DEMO_ADMIN = { email: "admin@demo.local", password: "demo-admin" };
const listeners = new Set<() => void>();

async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`aysa-demo:${text}`));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}
const now = () => new Date().toISOString();
// Same texts as supabase.ts so the demo behaves exactly like the live panel.
const STALE_QUOTE = "این سفارش در این فاصله تغییر کرده است (مثلاً برآورد عوض شده). صفحه را به‌روز کن، برآورد تازه را ببین و دوباره تأیید کن.";
const STALE_ADMIN = "این سفارش در این فاصله تغییر کرده است (مثلاً مشتری پیام داده یا لغو کرده). صفحه را به‌روز کن و دوباره ذخیره کن.";
const id = () => crypto.randomUUID();
/** Same rule as normalize_phone() in supabase/phone-login-and-designs.sql. */
const normPhone = (v: string) => {
  const d = v.replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, "");
  return d.startsWith("0098") ? "0" + d.slice(4) : d.startsWith("98") && d.length === 12 ? "0" + d.slice(2) : d.startsWith("9") && d.length === 10 ? "0" + d : d;
};

async function load(): Promise<Db> {
  let db: Db | null = null;
  try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { db = null; }
  if (!db) {
    db = { accounts: [], orders: [], messages: [], session: null };
    db.accounts.push({ id: id(), email: DEMO_ADMIN.email, full_name: "مدیر نمایشی", phone: "", role: "admin", created_at: now(), password: await hash(DEMO_ADMIN.password) });
    save(db);
  }
  // Demo data saved by an older version of the panel lacks the newer order fields.
  db.orders = db.orders.map(o => ({ ...o, accepted_quote: o.accepted_quote ?? "", accepted_at: o.accepted_at ?? null, last_activity_at: o.last_activity_at ?? o.updated_at }));
  db.reads ??= {};
  return db;
}
function save(db: Db) { localStorage.setItem(KEY, JSON.stringify(db)); }
function emit() { listeners.forEach(cb => cb()); }
function strip(account: Account): Profile { const { password: _password, ...profile } = account; return profile; }

async function me(db?: Db) {
  const data = db ?? await load();
  const account = data.accounts.find(a => a.id === data.session);
  if (!account) throw new PanelError("لطفاً دوباره وارد شو.");
  return { db: data, account };
}
async function admin() {
  const ctx = await me();
  if (ctx.account.role !== "admin") throw new PanelError("دسترسی ادمین نداری.");
  return ctx;
}

export function createLocalBackend(): Backend {
  return {
    mode: "local",
    async getProfile() {
      const db = await load();
      const account = db.accounts.find(a => a.id === db.session);
      return account ? strip(account) : null;
    },
    onAuthChange(cb) { listeners.add(cb); return () => { listeners.delete(cb); }; },
    async signUp({ email, password, full_name, phone, sms_ok }) {
      const db = await load();
      const normalized = email.trim().toLowerCase();
      if (db.accounts.some(a => a.email === normalized)) throw new PanelError("با این ایمیل قبلاً ثبت‌نام شده است. وارد شو.");
      const account: Account = { id: id(), email: normalized, full_name, phone, sms_ok, role: "customer", created_at: now(), password: await hash(password) };
      db.accounts.push(account);
      db.session = account.id;
      save(db); emit();
      return { needsConfirm: false };
    },
    async signIn(login, password) {
      const db = await load();
      const phone = looksLikePhone(login) ? normPhone(login) : "";
      const hashed = await hash(password);
      const account = phone
        ? db.accounts.find(a => normPhone(a.phone) === phone && a.password === hashed)
        : db.accounts.find(a => a.email === login.trim().toLowerCase());
      if (!account || account.password !== hashed) throw new PanelError(phone ? "شماره یا رمز عبور درست نیست." : "ایمیل یا رمز عبور درست نیست.");
      db.session = account.id;
      save(db); emit();
    },
    async resendConfirmation() { throw new PanelError("در حالت نمایشی ایمیلی فرستاده نمی‌شود."); },
    async signOut() { const db = await load(); db.session = null; save(db); emit(); },
    async requestPasswordReset() { throw new PanelError("در حالت نمایشی ایمیل بازیابی فرستاده نمی‌شود."); },
    async updatePassword(password) { const { db, account } = await me(); account.password = await hash(password); save(db); },
    async updateProfile(patch) { const { db, account } = await me(); Object.assign(account, patch); save(db); emit(); },

    async myOrders() {
      const { db, account } = await me();
      return db.orders.filter(o => o.user_id === account.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async createOrder(input) {
      const { db, account } = await me();
      const at = now();
      const order: Order = { ...input, id: id(), user_id: account.id, status: "new", quote: "", admin_note: "", accepted_quote: "", accepted_at: null, created_at: at, updated_at: at, last_activity_at: at };
      db.orders.push(order); save(db);
      return order;
    },
    async cancelOrder(orderId) {
      const { db, account } = await me();
      const order = db.orders.find(o => o.id === orderId && o.user_id === account.id);
      if (!order || !["new", "reviewing", "quoted"].includes(order.status)) throw new PanelError("این سفارش دیگر قابل لغو نیست.");
      const at = now();
      Object.assign(order, { status: "cancelled", updated_at: at, last_activity_at: at }); save(db);
    },
    async acceptQuote(orderId, seen) {
      const { db, account } = await me();
      const order = db.orders.find(o => o.id === orderId && o.user_id === account.id);
      // Same rule as accept_quote() in schema.sql: only a changed quote text makes it stale.
      if (!order || order.status !== "quoted" || !order.quote.trim() || order.quote !== seen.quote) throw new PanelError(STALE_QUOTE, "stale");
      const at = now();
      Object.assign(order, { status: "in_progress", accepted_quote: order.quote, accepted_at: at, updated_at: at, last_activity_at: at }); save(db);
    },
    async messages(orderId) {
      const { db, account } = await me();
      const order = db.orders.find(o => o.id === orderId);
      if (!order || (order.user_id !== account.id && account.role !== "admin")) return [];
      return db.messages.filter(m => m.order_id === orderId).sort((a, b) => a.created_at.localeCompare(b.created_at));
    },
    async sendMessage(orderId, body) {
      const { db, account } = await me();
      const order = db.orders.find(o => o.id === orderId);
      const asAdmin = account.role === "admin";
      if (!order || (order.user_id !== account.id && !asAdmin)) throw new PanelError("سفارش پیدا نشد.");
      if (!asAdmin && ["cancelled", "delivered"].includes(order.status)) throw new PanelError("این سفارش بسته شده است و دیگر نمی‌شود برایش پیام فرستاد.");
      const at = now();
      db.messages.push({ id: id(), order_id: orderId, sender_id: account.id, from_admin: asAdmin, body, created_at: at });
      // Same rule as schema.sql: only a customer's message counts as a change to the order row.
      order.last_activity_at = at;
      if (!asAdmin) order.updated_at = at;
      save(db);
    },
    async markRead(orderId) {
      const { db, account } = await me();
      const reads = (db.reads ??= {});
      (reads[account.id] ??= {})[orderId] = now(); save(db);
    },
    async reads() {
      const { db, account } = await me();
      return new Map(Object.entries(db.reads?.[account.id] ?? {}));
    },

    async saveDesign(design) {
      const { db, account } = await me();
      const list = (db.designs ??= []);
      const at = now();
      const found = list.find(d => d.user_id === account.id && d.business === design.business);
      if (found) Object.assign(found, design, { updated_at: at });
      else list.push({ ...design, user_id: account.id, created_at: at, updated_at: at });
      save(db);
    },
    async myDesigns() {
      const { db, account } = await me();
      return (db.designs ?? []).filter(d => d.user_id === account.id).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    },
    async adminDesigns() {
      const { db } = await admin();
      return (db.designs ?? [])
        .map(d => { const c = db.accounts.find(a => a.id === d.user_id); return { ...d, customer: c ? { full_name: c.full_name, email: c.email, phone: c.phone } : null }; })
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    },

    async adminOrders() {
      const { db } = await admin();
      return db.orders
        .map(o => { const c = db.accounts.find(a => a.id === o.user_id); return { ...o, customer: c ? { full_name: c.full_name, email: c.email, phone: c.phone } : null }; })
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async adminUpdateOrder(orderId, patch, expectedUpdatedAt) {
      const { db } = await admin();
      const order = db.orders.find(o => o.id === orderId);
      if (!order) throw new PanelError("سفارش پیدا نشد.");
      if (expectedUpdatedAt && order.updated_at !== expectedUpdatedAt) throw new PanelError(STALE_ADMIN, "stale");
      const next = { ...order, ...patch };
      if (next.status === "quoted" && !next.quote.trim() && (order.status !== "quoted" || next.quote !== order.quote)) throw new PanelError("برای وضعیت «پیش‌فاکتور» اول متن برآورد زمان و هزینه را بنویس.", "quote_required");
      // Same rule as schema.sql: a save that changes nothing keeps updated_at as it was.
      if ((Object.keys(patch) as (keyof AdminOrderPatch)[]).every(k => patch[k] === order[k])) return;
      const at = now();
      Object.assign(order, patch, { updated_at: at }, next.status !== order.status ? { last_activity_at: at } : {}); save(db);
    },
    async adminUsers() {
      const { db } = await admin();
      return db.accounts.map(a => ({ ...strip(a), order_count: db.orders.filter(o => o.user_id === a.id).length }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async adminSetRole(userId, role) {
      const { db, account } = await admin();
      if (userId === account.id && role !== "admin") throw new PanelError("نمی‌توانی دسترسی ادمین خودت را برداری.");
      const target = db.accounts.find(a => a.id === userId);
      if (!target) throw new PanelError("کاربر پیدا نشد.");
      target.role = role; save(db);
    },
  };
}
