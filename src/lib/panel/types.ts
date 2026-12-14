export type Role = "customer" | "admin";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  created_at: string;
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
  sender_id: string;
  from_admin: boolean;
  body: string;
  created_at: string;
};

export type AdminOrderPatch = Partial<Pick<Order, "status" | "quote" | "admin_note">>;

export type ProfileWithCount = Profile & { order_count: number };

export interface Backend {
  mode: "supabase" | "local";
  getProfile(): Promise<Profile | null>;
  onAuthChange(cb: () => void): () => void;
  /** True after the visitor arrived from a password-reset link and has not set a new password yet. */
  isRecovery?(): boolean;
  endRecovery?(): void;
  signUp(input: { email: string; password: string; full_name: string; phone: string }): Promise<{ needsConfirm: boolean }>;
  signIn(email: string, password: string): Promise<void>;
  /** Sends the sign-up confirmation email again; only offered when the backend sends emails. */
  resendConfirmation?(email: string): Promise<void>;
  /** Redirects to Google; only offered when the backend supports it. */
  signInWithGoogle?(): Promise<void>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  updateProfile(patch: Pick<Profile, "full_name" | "phone">): Promise<void>;

  myOrders(): Promise<Order[]>;
  createOrder(order: NewOrder): Promise<Order>;
  cancelOrder(id: string): Promise<void>;
  /**
   * Customer accepts the quote: quoted → in_progress. `seenUpdatedAt` is the order's updated_at
   * as the customer saw it; fails with a PanelError if the order (e.g. the quote) changed since.
   */
  acceptQuote(id: string, seenUpdatedAt: string): Promise<void>;
  messages(orderId: string): Promise<Message[]>;
  sendMessage(orderId: string, body: string): Promise<void>;
  /** Remembers that the signed-in user has seen this order as it is now. */
  markRead(orderId: string): Promise<void>;
  /** When the signed-in user last opened each order: order id → ISO time. */
  reads(): Promise<Map<string, string>>;

  adminOrders(): Promise<Order[]>;
  /** Fails with a PanelError if the order changed since `expectedUpdatedAt` (someone else saved first). */
  adminUpdateOrder(id: string, patch: AdminOrderPatch, expectedUpdatedAt?: string): Promise<void>;
  adminUsers(): Promise<ProfileWithCount[]>;
  adminSetRole(userId: string, role: Role): Promise<void>;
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
