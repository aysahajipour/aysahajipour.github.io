export type Role = "customer" | "admin";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  created_at: string;
  /** Agreed to get text messages with offers and follow-ups (supabase/2026-12-29-sms-consent.sql). */
  sms_ok?: boolean;
};

export const orderStatuses = ["new", "reviewing", "quoted", "in_progress", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const statusLabels: Record<OrderStatus, string> = {
  new: "ثبت شد",
  reviewing: "در حال بررسی",
  quoted: "پیش‌فاکتور ارسال شد",
  in_progress: "در حال انجام",
  delivered: "تحویل شد",
  cancelled: "لغو شد",
};

export const statusHints: Record<OrderStatus, string> = {
  new: "سفارش رسید. به‌زودی بررسی می‌شود.",
  reviewing: "جزئیات در حال بررسی است و اگر سؤالی باشد در پیام‌ها می‌پرسم.",
  quoted: "برآورد زمان و هزینه آماده است؛ آن را ببین و اگر موافقی «تأیید برآورد» را بزن.",
  in_progress: "پروژه در حال ساخت است.",
  delivered: "پروژه تحویل شد.",
  cancelled: "این سفارش لغو شده است.",
};

export type Order = {
  id: string;
  /** Null once the customer's account was deleted (the order is kept). */
  user_id: string | null;
  title: string;
  project_type: string;
  package: string;
  features: string[];
  budget: string;
  timeline: string;
  details: string;
  contact_method: string;
  status: OrderStatus;
  quote: string;
  admin_note: string;
  /** The quote text the customer accepted, and when (empty / null until then). */
  accepted_quote: string;
  accepted_at: string | null;
  created_at: string;
  /** Last change to the order row; used to detect conflicting saves. */
  updated_at: string;
  /** Last message or status change by anyone; used for sorting and unread markers. */
  last_activity_at: string;
  /** Filled in for admin lists. */
  customer?: Pick<Profile, "full_name" | "email" | "phone"> | null;
};

export type NewOrder = Pick<Order, "title" | "project_type" | "package" | "features" | "budget" | "timeline" | "details" | "contact_method">;

export type Message = {
  id: string;
  order_id: string;
  /** Null once the sender's account was deleted (the message is kept with the order). */
  sender_id: string | null;
  from_admin: boolean;
  body: string;
  created_at: string;
};

/** A design saved from the demo builder: one per user and business type. `settings` mirrors the builder's URL parameters. */
export type DemoDesign = {
  user_id: string;
  business: string;
  brand: string;
  settings: Record<string, string>;
  created_at: string;
  updated_at: string;
  /** Filled in for admin lists. */
  customer?: Pick<Profile, "full_name" | "email" | "phone"> | null;
};

/** True for something typed into the sign-in field that looks like a mobile number rather than an email. */
export const looksLikePhone = (v: string) => !v.includes("@") && /^[+\d۰-۹٠-٩\s-]{8,}$/.test(v.trim());

export type AdminOrderPatch = Partial<Pick<Order, "status" | "quote" | "admin_note">>;

export type ProfileWithCount = Profile & { order_count: number };

/** Site visit totals for the admin panel (supabase/visit-stats.sql → admin_visit_stats()). */
export interface VisitStats {
  days: number;
  /** Different browsers that visited in the period, and how many of them came for the first time. */
  visitors: number;
  new_visitors: number;
  /** Visits: a new one starts after 30 minutes without activity. */
  sessions: number;
  views: number;
  avg_session_seconds: number;
  total_seconds: number;
  pages_per_session: number;
  /** Percent of visits that saw only one page. */
  bounce_rate: number;
  online_now: number;
  today_visitors: number;
  /** The owner's browsers left out of all of this; missing until supabase/2026-12-29b-own-visits.sql has been run. */
  own_browsers?: number;
  daily: { day: string; visitors: number; views: number }[];
  pages: { path: string; views: number; visitors: number; avg_seconds: number }[];
  /** host "" means typed in, a bookmark or an app that hides where the visitor came from. */
  referrers: { host: string; visitors: number }[];
  devices: { device: "mobile" | "tablet" | "desktop"; visitors: number }[];
  languages: { lang: string; visitors: number }[];
}

/** A request sent from the public order form, without an account (supabase/leads.sql). */
export const leadStatusLabels = { new: "تازه", contacted: "پیگیری شد", closed: "بسته شد" } as const;
export type LeadStatus = keyof typeof leadStatusLabels;
export type Lead = {
  id: string; name: string; contact: string; project_type: string; package: string;
  goal: string; message: string; lang: string; status: LeadStatus; created_at: string;
};

export interface Backend {
  mode: "supabase" | "local";
  getProfile(): Promise<Profile | null>;
  onAuthChange(cb: () => void): () => void;
  /** True after the visitor arrived from a password-reset link and has not set a new password yet. */
  isRecovery?(): boolean;
  endRecovery?(): void;
  /** `captchaToken`: a CAPTCHA answer, only when the site has one configured (see turnstileSiteKey). */
  signUp(input: { email: string; password: string; full_name: string; phone: string; sms_ok: boolean; captchaToken?: string }): Promise<{ needsConfirm: boolean }>;
  /** `login` is an email, or a mobile number saved in the profile (see supabase/phone-login-and-designs.sql). */
  signIn(login: string, password: string, captchaToken?: string): Promise<void>;
  /** Sends the sign-up confirmation email again; only offered when the backend sends emails. */
  resendConfirmation?(email: string, captchaToken?: string): Promise<void>;
  /** Redirects to Google; only offered when the backend supports it. */
  signInWithGoogle?(): Promise<void>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string, captchaToken?: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  updateProfile(patch: Partial<Pick<Profile, "full_name" | "phone" | "sms_ok">>): Promise<void>;

  myOrders(): Promise<Order[]>;
  createOrder(order: NewOrder): Promise<Order>;
  cancelOrder(id: string): Promise<void>;
  /**
   * Customer accepts the quote: quoted → in_progress. `seen` is the order as the customer saw it:
   * fails with a PanelError (code "stale") if the quote text changed since. Other changes (e.g. the
   * admin's private note) do not block it. `seen.updated_at` is only used with an older schema.sql.
   */
  acceptQuote(id: string, seen: Pick<Order, "quote" | "updated_at">): Promise<void>;
  messages(orderId: string): Promise<Message[]>;
  sendMessage(orderId: string, body: string): Promise<void>;
  /** Remembers that the signed-in user has seen this order as it is now. */
  markRead(orderId: string): Promise<void>;
  /** When the signed-in user last opened each order: order id → ISO time. */
  reads(): Promise<Map<string, string>>;

  /** Saves (upserts) the signed-in user's design for one business type. */
  saveDesign(design: Pick<DemoDesign, "business" | "brand" | "settings">): Promise<void>;
  myDesigns(): Promise<DemoDesign[]>;
  adminDesigns(): Promise<DemoDesign[]>;

  adminOrders(): Promise<Order[]>;
  /** Fails with a PanelError if the order changed since `expectedUpdatedAt` (someone else saved first). */
  adminUpdateOrder(id: string, patch: AdminOrderPatch, expectedUpdatedAt?: string): Promise<void>;
  adminUsers(): Promise<ProfileWithCount[]>;
  adminSetRole(userId: string, role: Role): Promise<void>;
  /** Visit statistics for the last `days` days; null until supabase/visit-stats.sql has been run. */
  adminVisitStats?(days: number): Promise<VisitStats | null>;
  /** Leaves this browser's visits, earlier ones too, out of the statistics. */
  adminOwnVisitor?(visitorId: string): Promise<void>;
  /** Requests from the public order form; null until supabase/leads.sql has been run. */
  adminLeads?(): Promise<Lead[] | null>;
  adminSetLeadStatus?(id: string, status: LeadStatus): Promise<void>;
  adminDeleteLead?(id: string): Promise<void>;
}

export class PanelError extends Error {
  /** Machine-readable reason when the UI reacts to it (e.g. "email_not_confirmed", "stale"). */
  code?: string;
  constructor(message: string, code?: string) { super(message); this.code = code; }
}

/** True when the order changed after the user last opened it. A missing read counts as unread for
 * admins (new orders), but for customers only once something happened after they placed the order. */
export function isUnread(order: Order, reads: Map<string, string> | null, asAdmin: boolean): boolean {
  if (!reads) return false;
  const activity = Date.parse(order.last_activity_at || order.updated_at);
  const read = reads.get(order.id);
  if (read) return activity > Date.parse(read);
  return asAdmin || activity > Date.parse(order.created_at) + 1000;
}
