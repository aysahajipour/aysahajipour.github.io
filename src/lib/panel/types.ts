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
  user_id: string;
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
  created_at: string;
  updated_at: string;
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
  /** Redirects to Google; only offered when the backend supports it. */
  signInWithGoogle?(): Promise<void>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  updateProfile(patch: Pick<Profile, "full_name" | "phone">): Promise<void>;

  myOrders(): Promise<Order[]>;
  createOrder(order: NewOrder): Promise<Order>;
  cancelOrder(id: string): Promise<void>;
  /** Customer accepts the quote: quoted → in_progress. */
  acceptQuote(id: string): Promise<void>;
  messages(orderId: string): Promise<Message[]>;
  sendMessage(orderId: string, body: string): Promise<void>;

  adminOrders(): Promise<Order[]>;
  /** Fails with a PanelError if the order changed since `expectedUpdatedAt` (someone else saved first). */
  adminUpdateOrder(id: string, patch: AdminOrderPatch, expectedUpdatedAt?: string): Promise<void>;
  adminUsers(): Promise<ProfileWithCount[]>;
  adminSetRole(userId: string, role: Role): Promise<void>;
}

export class PanelError extends Error {}
