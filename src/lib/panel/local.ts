/**
 * Demo backend kept in this browser's localStorage. It lets the panels work
 * before a real backend is connected; nothing leaves the visitor's device.
 */
import { PanelError, type Backend, type Message, type Order, type Profile } from "./types";

type Account = Profile & { password: string };
type Db = { accounts: Account[]; orders: Order[]; messages: Message[]; session: string | null };

const KEY = "aysa-panel-demo-v1";
export const DEMO_ADMIN = { email: "admin@demo.local", password: "demo-admin" };
const listeners = new Set<() => void>();

async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`aysa-demo:${text}`));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();

async function load(): Promise<Db> {
  let db: Db | null = null;
  try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { db = null; }
  if (!db) {
    db = { accounts: [], orders: [], messages: [], session: null };
    db.accounts.push({ id: id(), email: DEMO_ADMIN.email, full_name: "مدیر نمایشی", phone: "", role: "admin", created_at: now(), password: await hash(DEMO_ADMIN.password) });
    save(db);
  }
  return db;
}
function save(db: Db) { localStorage.setItem(KEY, JSON.stringify(db)); }
function emit() { listeners.forEach(cb => cb()); }
function strip({ password: _password, ...profile }: Account): Profile { return profile; }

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
    async signUp({ email, password, full_name, phone }) {
      const db = await load();
      const normalized = email.trim().toLowerCase();
      if (db.accounts.some(a => a.email === normalized)) throw new PanelError("با این ایمیل قبلاً ثبت‌نام شده است. وارد شو.");
      const account: Account = { id: id(), email: normalized, full_name, phone, role: "customer", created_at: now(), password: await hash(password) };
      db.accounts.push(account);
      db.session = account.id;
      save(db); emit();
      return { needsConfirm: false };
    },
    async signIn(email, password) {
      const db = await load();
      const account = db.accounts.find(a => a.email === email.trim().toLowerCase());
      if (!account || account.password !== await hash(password)) throw new PanelError("ایمیل یا رمز عبور درست نیست.");
      db.session = account.id;
      save(db); emit();
    },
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
      const order: Order = { ...input, id: id(), user_id: account.id, status: "new", quote: "", admin_note: "", created_at: now(), updated_at: now() };
      db.orders.push(order); save(db);
      return order;
    },
    async cancelOrder(orderId) {
      const { db, account } = await me();
      const order = db.orders.find(o => o.id === orderId && o.user_id === account.id);
      if (!order || !["new", "reviewing", "quoted"].includes(order.status)) throw new PanelError("این سفارش دیگر قابل لغو نیست.");
      order.status = "cancelled"; order.updated_at = now(); save(db);
    },
    async acceptQuote(orderId) {
      const { db, account } = await me();
      const order = db.orders.find(o => o.id === orderId && o.user_id === account.id);
      if (!order || order.status !== "quoted") throw new PanelError("وضعیت این سفارش عوض شده است؛ صفحه را دوباره بارگذاری کن.");
      order.status = "in_progress"; order.updated_at = now(); save(db);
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
      if (!order || (order.user_id !== account.id && account.role !== "admin")) throw new PanelError("سفارش پیدا نشد.");
      db.messages.push({ id: id(), order_id: orderId, sender_id: account.id, from_admin: account.role === "admin", body, created_at: now() });
      order.updated_at = now(); save(db);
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
      if (expectedUpdatedAt && order.updated_at !== expectedUpdatedAt) throw new PanelError("این سفارش در این فاصله تغییر کرده است. صفحه را به‌روز کن و دوباره ذخیره کن.");
      Object.assign(order, patch, { updated_at: now() }); save(db);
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
