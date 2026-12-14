"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ArrowUpLeft, ClipboardList, LayoutDashboard, MessageCircle, PlusCircle, Sparkles, UserRound } from "lucide-react";
import { ORDER_DRAFT_KEY } from "@/lib/panel/backend";
import { site } from "@/lib/site";
import type { Order } from "@/lib/panel/types";
import AuthForm from "@/app/_panel/AuthForm";
import OrderForm from "@/app/_panel/OrderForm";
import OrderThread from "@/app/_panel/OrderThread";
import { OrderFacts } from "@/app/_panel/OrderDetails";
import ProfileForm from "./ProfileForm";
import { DemoBanner, Empty, errorMessage, fmtDay, Loading, Shell, shortId, StatusBadge, useHashView, usePanel } from "@/app/_panel/ui";

type View = "home" | "new" | "orders" | "order" | "profile";

export default function AccountApp() {
  const { api, profile, loading, refresh } = usePanel();
  const [view, arg, go] = useHashView<View>("home");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [justCreated, setJustCreated] = useState("");

  useEffect(() => { setHasDraft(Boolean(sessionStorage.getItem(ORDER_DRAFT_KEY))); }, []);

  const loadOrders = useCallback(async () => {
    if (!api || !profile) return;
    try { setOrders(await api.myOrders()); setError(""); } catch (e) { setError(errorMessage(e)); }
  }, [api, profile]);
  useEffect(() => { void loadOrders(); }, [loadOrders, view]);

  // A design handed over from the demo builder goes straight to the order form.
  useEffect(() => { if (profile && hasDraft && view === "home") go("new"); }, [profile, hasDraft, view, go]);

  if (loading || !api) return <Loading />;
  if (!profile) return <AuthForm api={api} intro={hasDraft ? <>
    <small>CLIENT AREA</small>
    <h1>طرحت آماده است؛ <em>فقط وارد شو.</em></h1>
    <p className="p-auth-lead"><Sparkles size={18} /> تنظیمات دموساز ذخیره شد. بعد از ورود یا ساخت حساب، فرم سفارش با همان طرح پر شده است.</p>
  </> : undefined} />;

  const open = orders?.filter(o => !["delivered", "cancelled"].includes(o.status)) ?? [];
  const current = view === "order" ? orders?.find(o => o.id === arg) : undefined;

  async function cancel(order: Order) {
    if (!api || !window.confirm("این سفارش لغو شود؟")) return;
    try { await api.cancelOrder(order.id); await loadOrders(); } catch (e) { setError(errorMessage(e)); }
  }

  return <Shell title="پنل کاربری" kicker="CLIENT AREA" profile={profile} active={view === "order" ? "orders" : view} onNav={v => go(v)}
    onSignOut={async () => { await api.signOut(); await refresh(); window.location.hash = ""; }}
    nav={[
      { id: "home", label: "پیشخوان", icon: <LayoutDashboard size={18} /> },
      { id: "new", label: "ثبت سفارش جدید", icon: <PlusCircle size={18} /> },
      { id: "orders", label: "سفارش‌های من", icon: <ClipboardList size={18} />, badge: open.length },
      { id: "profile", label: "حساب کاربری", icon: <UserRound size={18} /> },
    ]}>
    <DemoBanner />
    {error && <p className="p-error" role="alert">{error}</p>}

    {view === "home" && <>
      <div className="p-hello">
        <div><small>خوش آمدی</small><h1>سلام {profile.full_name || "دوست من"} 👋</h1><p>از اینجا سفارش تازه ثبت کن، وضعیت سفارش‌هایت را ببین و دربارهٔ هر کدام پیام بده.</p></div>
        <button type="button" className="p-btn p-btn-primary p-btn-lg" onClick={() => go("new")}><PlusCircle size={19} /> ثبت سفارش جدید</button>
      </div>
      <div className="p-stats">
        <div><small>همهٔ سفارش‌ها</small><strong>{(orders?.length ?? 0).toLocaleString("fa-IR")}</strong></div>
        <div><small>در جریان</small><strong>{open.length.toLocaleString("fa-IR")}</strong></div>
        <div><small>منتظر تأیید تو</small><strong>{(orders?.filter(o => o.status === "quoted").length ?? 0).toLocaleString("fa-IR")}</strong></div>
        <div><small>تحویل‌شده</small><strong>{(orders?.filter(o => o.status === "delivered").length ?? 0).toLocaleString("fa-IR")}</strong></div>
      </div>
      <section className="p-card">
        <div className="p-card-head"><h2>آخرین سفارش‌ها</h2>{(orders?.length ?? 0) > 0 && <button type="button" className="p-link" onClick={() => go("orders")}>همه <ArrowUpLeft size={15} /></button>}</div>
        <OrderList orders={orders?.slice(0, 4) ?? null} onOpen={id => go("order", id)} onNew={() => go("new")} />
      </section>
      <section className="p-card p-help-card">
        <div><h2>سؤالی داری؟</h2><p>قبل از ثبت سفارش هم می‌توانی مستقیم پیام بدهی.</p></div>
        <a className="p-btn p-btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> واتساپ</a>
      </section>
    </>}

    {view === "new" && <>
      <div className="p-page-head"><h1>ثبت سفارش جدید</h1><p>سه قدم کوتاه؛ بعد از ثبت، وضعیت سفارش را همین‌جا می‌بینی و برآورد زمان و هزینه برایت فرستاده می‌شود.</p></div>
      <OrderForm api={api} onCreated={order => { setHasDraft(false); setJustCreated(order.id); void loadOrders().then(() => go("order", order.id)); }} />
    </>}

    {view === "orders" && <>
      <div className="p-page-head p-page-head-row"><div><h1>سفارش‌های من</h1><p>روی هر سفارش بزن تا جزئیات، وضعیت و پیام‌هایش را ببینی.</p></div><button type="button" className="p-btn p-btn-primary" onClick={() => go("new")}><PlusCircle size={17} /> سفارش جدید</button></div>
      <section className="p-card"><OrderList orders={orders} onOpen={id => go("order", id)} onNew={() => go("new")} /></section>
    </>}

    {view === "order" && (orders === null ? <Loading /> : !current ? <Empty title="سفارش پیدا نشد" text="ممکن است لینک اشتباه باشد." action={<button type="button" className="p-btn p-btn-ghost" onClick={() => go("orders")}>سفارش‌های من</button>} /> : <>
      <button type="button" className="p-back" onClick={() => go("orders")}><ArrowRight size={16} /> سفارش‌های من</button>
      {justCreated === current.id && <p className="p-notice p-success" role="status">سفارشت ثبت شد! به‌زودی بررسی می‌شود و نتیجه را همین‌جا می‌بینی.</p>}
      <div className="p-detail-grid">
        <OrderFacts order={current} />
        <div className="p-detail-side">
          <OrderThread api={api} orderId={current.id} asAdmin={false} disabled={current.status === "cancelled"} />
          {["new", "reviewing", "quoted"].includes(current.status) && <button type="button" className="p-btn p-btn-danger-ghost" onClick={() => void cancel(current)}>لغو سفارش</button>}
        </div>
      </div>
    </>)}

    {view === "profile" && <ProfileForm api={api} profile={profile} onSaved={refresh} />}
  </Shell>;
}

function OrderList({ orders, onOpen, onNew }: { orders: Order[] | null; onOpen: (id: string) => void; onNew: () => void }) {
  if (!orders) return <p className="p-muted">در حال بارگذاری…</p>;
  if (orders.length === 0) return <Empty title="هنوز سفارشی ثبت نکرده‌ای" text="اولین سفارشت را در کمتر از سه دقیقه ثبت کن." action={<button type="button" className="p-btn p-btn-primary" onClick={onNew}><PlusCircle size={17} /> ثبت سفارش</button>} />;
  return <ul className="p-list">{orders.map(o => <li key={o.id}>
    <button type="button" onClick={() => onOpen(o.id)}>
      <span className="p-list-main"><strong>{o.title}</strong><small>#{shortId(o.id)} · {o.project_type} · {fmtDay(o.created_at)}</small></span>
      <StatusBadge status={o.status} /><ArrowUpLeft size={16} className="p-list-go" />
    </button>
  </li>)}</ul>;
}
