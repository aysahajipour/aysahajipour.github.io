"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ArrowUpLeft, CheckCircle2, ClipboardList, KeyRound, LayoutDashboard, MessageCircle, Palette, PlusCircle, RefreshCw, UserRound } from "lucide-react";
import { readOrderDraft } from "@/lib/panel/backend";
import { AFTER_LOGIN_KEY } from "@/lib/panel/keys";
import { canOpenDemos, rememberDemoReturn, takeDemoReturn } from "@/lib/demoAccess";
import { site } from "@/lib/site";
import { isUnread, type DemoDesign, type Order } from "@/lib/panel/types";
import { DesignList } from "@/app/_panel/DesignList";
import AuthForm from "@/app/_panel/AuthForm";
import OrderForm from "@/app/_panel/OrderForm";
import OrderThread from "@/app/_panel/OrderThread";
import { OrderFacts } from "@/app/_panel/OrderDetails";
import ProfileForm from "./ProfileForm";
import { clearViewHash, DemoBanner, Empty, errorMessage, fmtDay, Loading, Offline, Shell, shortId, StatusBadge, UnreadDot, useHashView, usePanel, usePolling } from "@/app/_panel/ui";
import type { Backend } from "@/lib/panel/types";
import { shown } from "@/lib/panel/orderOptions";
import { nr, to } from "@/i18n/edition";

const views = ["home", "new", "orders", "order", "designs", "profile"] as const;
type View = (typeof views)[number];

export default function AccountApp() {
  const { api, profile, loading, offline, refresh } = usePanel();
  const [view, arg, go] = useHashView<View>("home", views);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [reads, setReads] = useState<Map<string, string> | null>(null);
  const [error, setError] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [formOpened, setFormOpened] = useState(false);
  const [formKey, setFormKey] = useState(0);
  if (view === "new" && !formOpened) setFormOpened(true);
  const [justCreated, setJustCreated] = useState("");

  useEffect(() => { setHasDraft(Boolean(readOrderDraft())); }, []);

  // Sent here by a locked demo (?next=/showcase/law/index.html&signup=1): remember where to go back,
  // in localStorage so it also works from the e-mail confirmation link, and open the sign-up form.
  const [fromDemo, setFromDemo] = useState(false);
  const [wantsSignup, setWantsSignup] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    const next = url.searchParams.get("next");
    if (!next && !url.searchParams.has("signup")) return;
    if (next) { rememberDemoReturn(next); setFromDemo(true); }
    setWantsSignup(url.searchParams.get("signup") === "1");
    url.searchParams.delete("next"); url.searchParams.delete("signup");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);

  /** The sample to go on to once the mobile number is there. */
  const [waiting, setWaiting] = useState("");

  // Signed in (or just confirmed the e-mail): go back to the demo that asked for an account.
  // Otherwise an admin who signed in here (popup, phone or e-mail) lands in the admin panel.
  useEffect(() => {
    if (!profile || hasDraft) return;
    try { sessionStorage.removeItem(AFTER_LOGIN_KEY); } catch { /* ignore */ }
    const back = takeDemoReturn();
    // Kept as well: a reload in between must not lose the way back.
    if (back && !canOpenDemos()) { rememberDemoReturn(back); setWaiting(back); }
    else if (back) window.location.replace(back);
    else if (profile.role === "admin") window.location.replace(to("/admin/"));
  }, [profile, hasDraft]);

  const loadOrders = useCallback(async () => {
    if (!api || !profile) return;
    try {
      // Unread markers are a nicety: if they fail to load, the orders still show.
      const [list, seen] = await Promise.all([api.myOrders(), api.reads().catch(() => null)]);
      setOrders(list); if (seen) setReads(seen); setError("");
    } catch (e) { setError(errorMessage(e)); }
  }, [api, profile]);
  useEffect(() => { void loadOrders(); }, [loadOrders, view]);
  const [designs, setDesigns] = useState<DemoDesign[] | null>(null);
  useEffect(() => { if (api && profile && (view === "designs" || view === "home")) void api.myDesigns().then(setDesigns).catch(() => setDesigns([])); }, [api, profile, view]);
  // Pick up the admin's replies and status changes while the panel stays open.
  usePolling(useCallback(() => { void loadOrders(); }, [loadOrders]), 30000, Boolean(api && profile));

  // Opening an order (or seeing it change while open) marks it read.
  const openOrder = view === "order" ? orders?.find(o => o.id === arg) : undefined;
  const openId = openOrder?.id;
  const openActivity = openOrder?.last_activity_at;
  useEffect(() => {
    if (!api || !openId || !openActivity) return;
    void api.markRead(openId).then(() => {
      const at = new Date(Math.max(Date.now(), Date.parse(openActivity))).toISOString();
      setReads(prev => new Map(prev ?? []).set(openId, at));
    }).catch(() => { /* unread markers are best-effort */ });
  }, [api, openId, openActivity]);

  // A design handed over from the demo builder goes straight to the order form.
  useEffect(() => { if (profile && hasDraft && view === "home") go("new"); }, [profile, hasDraft, view, go]);

  if (!profile && offline) return <Offline onRetry={() => void refresh()} />;
  if (!profile || !api) return <>{loading && <Loading wait />}<AuthForm api={api} key={wantsSignup ? "register" : "login"} initialMode={wantsSignup ? "register" : "login"}
    title={hasDraft ? "طرحت آماده است" : fromDemo ? "برای دیدن این نمونه عضو شو" : undefined}
    hello={hasDraft ? "طرحت را نگه داشته‌ام. وارد شو تا فرم سفارش با همان پر شود." : fromDemo ? "رایگان است و بعدش همان سایت باز می‌شود." : undefined} /></>;

  if (waiting) return <AuthForm phoneOnly={{ onDone: () => { takeDemoReturn(); window.location.replace(waiting); }, onSkip: () => { takeDemoReturn(); setWaiting(""); } }} />;

  const open = orders?.filter(o => !["delivered", "cancelled"].includes(o.status)) ?? [];
  const current = openOrder;
  // Orders that need the customer: something new happened, or a quote waits for their answer.
  const attention = orders?.filter(o => o.status === "quoted" || isUnread(o, reads, false)).length ?? 0;

  async function signOut() {
    try { await api!.signOut(); } catch { /* the backend already falls back to a local sign-out */ }
    await refresh(); clearViewHash();
  }

  if (api.isRecovery?.()) return <Shell title="پنل کاربری" kicker="پنل مشتری" profile={profile} active="profile" onNav={() => {}} onSignOut={() => void signOut()} nav={[]}>
    <SetNewPassword api={api} email={profile.email} onDone={() => { api.endRecovery?.(); void refresh(); go("home"); }} />
  </Shell>;

  async function accept(order: Order) {
    if (!api || !window.confirm("برآورد زمان و هزینه را تأیید می‌کنی؟ بعد از تأیید، کار شروع می‌شود و هماهنگی پرداخت در پیام‌ها انجام می‌شود.")) return;
    try { await api.acceptQuote(order.id, { quote: order.quote, updated_at: order.updated_at }); await loadOrders(); }
    // On a conflict, show the order as it is now so the customer sees what changed.
    catch (e) { await loadOrders(); setError(errorMessage(e)); }
  }

  async function cancel(order: Order) {
    if (!api || !window.confirm("این سفارش لغو شود؟")) return;
    try { await api.cancelOrder(order.id); await loadOrders(); } catch (e) { setError(errorMessage(e)); }
  }

  return <Shell title="پنل کاربری" kicker="پنل مشتری" profile={profile} active={view === "order" ? "orders" : view} onNav={v => go(v)}
    onSignOut={() => void signOut()}
    nav={[
      { id: "home", label: "پیشخوان", icon: <LayoutDashboard size={18} /> },
      { id: "new", label: "ثبت سفارش جدید", icon: <PlusCircle size={18} /> },
      { id: "orders", label: "سفارش‌های من", icon: <ClipboardList size={18} />, badge: attention },
      { id: "designs", label: "طرح‌های دموساز", icon: <Palette size={18} /> },
      { id: "profile", label: "حساب کاربری", icon: <UserRound size={18} /> },
    ]}>
    <DemoBanner />
    {error && <p className="p-error" role="alert">{error}</p>}

    {view === "home" && <>
      <div className="p-hello">
        <div><small>خوش آمدی</small><h1>سلام {profile.full_name || "دوست من"} 👋</h1><p>از اینجا سفارش تازه ثبت کن، وضعیت سفارش‌هایت را ببین و درباره‌ی هر کدام پیام بده.</p></div>
        <button type="button" className="p-btn p-btn-primary p-btn-lg" onClick={() => go("new")}><PlusCircle size={19} /> ثبت سفارش جدید</button>
      </div>
      {orders?.length === 0 && designs?.length === 0 && <section className="p-card p-start" aria-labelledby="start-title">
        <h2 id="start-title">حسابت آماده است 🎉 حالا سه قدم داری:</h2>
        <ol>
          <li><b>۱</b><div><strong>یک سایت نمونه ببین</strong><p>سایت کسب‌وکاری شبیه خودت را باز کن و در آن بگرد.</p></div><a className="p-btn p-btn-primary" href={to("/#work")}>دیدن نمونه‌ها</a></li>
          <li><b>۲</b><div><strong>یکی از سه طراحی را انتخاب کن</strong><p>همان لحظه می‌بینی سایت تو چه شکلی می‌شود. خودکار ذخیره می‌شود.</p></div><a className="p-btn p-btn-ghost" href={to("/demo/")}>ساختن سایت خودم</a></li>
          <li><b>۳</b><div><strong>اگر پسندیدی، همان را سفارش بده</strong><p>ظرف ۲۴ ساعت قیمت و زمان را همین‌جا می‌بینی.</p></div><button type="button" className="p-btn p-btn-ghost" onClick={() => go("new")}>ثبت سفارش</button></li>
        </ol>
      </section>}
      {(orders?.length ?? 0) > 0 && <div className="p-stats">
        <div><small>همه‌ی سفارش‌ها</small><strong>{nr(orders?.length ?? 0)}</strong></div>
        <div><small>در جریان</small><strong>{nr(open.length)}</strong></div>
        <div><small>منتظر تأیید تو</small><strong>{nr(orders?.filter(o => o.status === "quoted").length ?? 0)}</strong></div>
        <div><small>تحویل‌شده</small><strong>{nr(orders?.filter(o => o.status === "delivered").length ?? 0)}</strong></div>
      </div>}
      {!(orders?.length === 0 && designs?.length === 0) && <section className="p-card">
        <div className="p-card-head"><h2>آخرین سفارش‌ها</h2>{(orders?.length ?? 0) > 0 && <button type="button" className="p-link" onClick={() => go("orders")}>همه <ArrowUpLeft size={15} /></button>}</div>
        <OrderList orders={orders?.slice(0, 4) ?? null} reads={reads} onOpen={id => go("order", id)} onNew={() => go("new")} />
      </section>}
      {(designs?.length ?? 0) > 0 && <section className="p-card">
        <div className="p-card-head"><h2>طرح‌های دموساز</h2><button type="button" className="p-link" onClick={() => go("designs")}>همه <ArrowUpLeft size={15} /></button></div>
        <DesignList designs={designs?.slice(0, 3) ?? null} />
      </section>}
      <section className="p-card p-help-card">
        <div><h2>سؤالی داری؟</h2><p>قبل از ثبت سفارش هم می‌توانی مستقیم پیام بدهی.</p></div>
        <a className="p-btn p-btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> واتساپ</a>
      </section>
    </>}

    {/* Stays in the page once opened, so looking at another section does not lose what was typed. */}
    {formOpened && <div className="p-keep" hidden={view !== "new"} key={formKey}>
      <div className="p-page-head"><h1>ثبت سفارش جدید</h1><p>یک فرم کوتاه؛ بعد از ثبت، وضعیت سفارش را همین‌جا می‌بینی و برآورد زمان و هزینه برایت فرستاده می‌شود.</p></div>
      <OrderForm api={api} onCreated={order => { setHasDraft(false); setJustCreated(order.id); // "Back" from the new order leads to the list, not to the form that was just sent.
        void loadOrders().then(() => { window.history.replaceState(window.history.state, "", "#orders"); go("order", order.id); setFormOpened(false); setFormKey(k => k + 1); }); }} />
    </div>}

    {view === "orders" && <>
      <div className="p-page-head p-page-head-row"><div><h1>سفارش‌های من</h1><p>روی هر سفارش بزن تا جزئیات، وضعیت و پیام‌هایش را ببینی.</p></div><button type="button" className="p-btn p-btn-primary" onClick={() => go("new")}><PlusCircle size={17} /> سفارش جدید</button></div>
      <section className="p-card"><OrderList orders={orders} reads={reads} onOpen={id => go("order", id)} onNew={() => go("new")} /></section>
    </>}

    {view === "order" && (orders === null ? (error ? <Empty heading title="سفارش‌ها بارگذاری نشد" text="اتصال را بررسی کن و دوباره امتحان کن." action={<button type="button" className="p-btn p-btn-ghost" onClick={() => void loadOrders()}><RefreshCw size={16} /> تلاش دوباره</button>} /> : <Loading />) : !current ? <Empty heading title="سفارش پیدا نشد" text="ممکن است لینک اشتباه باشد." action={<button type="button" className="p-btn p-btn-ghost" onClick={() => go("orders")}>سفارش‌های من</button>} /> : <>
      <button type="button" className="p-back" onClick={() => go("orders")}><ArrowRight size={16} /> سفارش‌های من</button>
      {justCreated === current.id && <p className="p-notice p-success" role="status">سفارشت ثبت شد! به‌زودی بررسی می‌شود و نتیجه را همین‌جا می‌بینی.</p>}
      <div className="p-detail-grid">
        <OrderFacts order={current} guide />
        <div className="p-detail-side">
          <OrderThread api={api} orderId={current.id} asAdmin={false} onSent={() => void loadOrders()}
            closed={current.status === "cancelled" ? "گفت‌وگوی این سفارش بسته شده است."
              : current.status === "delivered" ? "این سفارش تحویل شده و گفت‌وگویش بسته است. برای کار تازه یا پشتیبانی، سفارش جدید ثبت کن یا از واتساپ پیام بده." : undefined} />
          <div className="p-quote-actions">
            {current.status === "quoted" && <button type="button" className="p-btn p-btn-primary" onClick={() => void accept(current)}><CheckCircle2 size={17} /> تأیید برآورد و شروع کار</button>}
            {["new", "reviewing", "quoted"].includes(current.status) && <button type="button" className="p-btn p-btn-danger-ghost" onClick={() => void cancel(current)}>لغو سفارش</button>}
          </div>
        </div>
      </div>
    </>)}

    {view === "designs" && <>
      <div className="p-page-head"><h1>طرح‌های دموساز</h1><p>هر طرحی که در دموساز می‌سازی خودکار اینجا ذخیره می‌شود؛ هر وقت خواستی بازش کن یا سفارشش بده.</p></div>
      <section className="p-card"><DesignList designs={designs} /></section>
    </>}

    {view === "profile" && <ProfileForm api={api} profile={profile} onSaved={refresh} />}
  </Shell>;
}

function OrderList({ orders, reads, onOpen, onNew }: { orders: Order[] | null; reads: Map<string, string> | null; onOpen: (id: string) => void; onNew: () => void }) {
  if (!orders) return <p className="p-muted">در حال بارگذاری…</p>;
  if (orders.length === 0) return <Empty title="هنوز سفارشی ثبت نکرده‌ای" text="اولین سفارشت را در کمتر از سه دقیقه ثبت کن." action={<button type="button" className="p-btn p-btn-primary" onClick={onNew}><PlusCircle size={17} /> ثبت سفارش</button>} />;
  return <ul className="p-list">{orders.map(o => {
    const unread = isUnread(o, reads, false);
    const waiting = o.status === "quoted";
    return <li key={o.id}>
    <button type="button" onClick={() => onOpen(o.id)} className={[unread && "p-unread", waiting && "p-await"].filter(Boolean).join(" ") || undefined}>
      {unread && <UnreadDot />}
      <span className="p-list-main"><strong><bdi dir="auto">{o.title}</bdi>{waiting && <span className="p-await-tag">منتظر تأیید تو</span>}</strong><small><bdi dir="ltr">#{shortId(o.id)}</bdi>{o.project_type && <> · {shown(o.project_type)}</>} · {fmtDay(o.created_at)}</small></span>
      <StatusBadge status={o.status} /><ArrowUpLeft size={16} className="p-list-go" />
    </button>
  </li>;
  })}</ul>;
}

const MISMATCH = "تکرار رمز با خود رمز یکی نیست.";

function SetNewPassword({ api, email, onDone }: { api: Backend; email: string; onDone: () => void }) {
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pass.length < 8) return setError("رمز عبور باید دست‌کم ۸ حرف باشد.");
    if (email && pass.trim().toLowerCase() === email.trim().toLowerCase()) return setError("رمز عبور نباید با ایمیلت یکی باشد؛ رمز دیگری انتخاب کن.");
    if (pass !== pass2) return setError(MISMATCH);
    setBusy(true); setError("");
    try { await api.updatePassword(pass); onDone(); } catch (err) { setError(errorMessage(err)); setBusy(false); }
  }
  return <>
    <div className="p-page-head"><h1>رمز عبور تازه</h1><p>از لینک بازیابی وارد شدی. یک رمز تازه انتخاب کن تا دفعه‌ی بعد با آن وارد شوی.</p></div>
    <form className="p-card" onSubmit={save} noValidate style={{ maxWidth: 480 }}>
      <label className="p-field"><span>رمز تازه</span><input type="password" value={pass} onChange={e => { setPass(e.target.value); setError(""); }} dir="ltr" autoComplete="new-password" minLength={8} maxLength={72} autoFocus
        aria-invalid={error ? true : undefined} aria-describedby={["new-pass-help", error ? "new-pass-error" : ""].filter(Boolean).join(" ")} />
        <small className="p-help" id="new-pass-help">دست‌کم ۸ حرف، و نه خودِ ایمیلت</small></label>
      <label className="p-field"><span>تکرار رمز تازه</span><input type="password" value={pass2} onChange={e => { setPass2(e.target.value); setError(""); }} dir="ltr" autoComplete="new-password" maxLength={72}
        aria-invalid={error === MISMATCH ? true : undefined} aria-describedby={error === MISMATCH ? "new-pass-error" : undefined} /></label>
      {error && <p className="p-error" id="new-pass-error" role="alert">{error}</p>}
      <button type="submit" className="p-btn p-btn-primary" disabled={busy}><KeyRound size={17} /> {busy ? "در حال ذخیره…" : "ذخیره‌ی رمز تازه"}</button>
    </form>
  </>;
}
