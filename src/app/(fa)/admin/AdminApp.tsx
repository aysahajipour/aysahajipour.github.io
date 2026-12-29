"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpLeft, ClipboardList, Download, LayoutDashboard, Mail, Phone, RefreshCw, Save, Search, ShieldCheck, ShieldOff, Users, Palette, BarChart3, Inbox } from "lucide-react";
import { isUnread, orderStatuses, PanelError, statusLabels, type AdminOrderPatch, type Order, type OrderStatus, type ProfileWithCount, type DemoDesign, type Lead, type VisitStats } from "@/lib/panel/types";
import { DesignList } from "@/app/_panel/DesignList";
import AuthForm from "@/app/_panel/AuthForm";
import OrderThread from "@/app/_panel/OrderThread";
import { OrderFacts } from "@/app/_panel/OrderDetails";
import LeadsView from "./LeadsView";
import VisitStatsView, { fmtDuration } from "./VisitStatsView";
import { isUuid, NO_TRACK_KEY, VISITOR_KEY } from "@/app/VisitTracker";
import { clearViewHash, DemoBanner, Empty, errorMessage, fmtDate, fmtDay, Loading, normalizeDigits, Offline, Shell, shortId, StatusBadge, UnreadDot, useHashView, usePanel, usePolling } from "@/app/_panel/ui";
import { shown } from "@/lib/panel/orderOptions";
import { DIR, nr, to } from "@/i18n/edition";

const views = ["dashboard", "orders", "order", "users", "designs", "stats", "leads"] as const;
type View = (typeof views)[number];
type Reads = Map<string, string> | null;

/** The same text typed with Persian or English digits, or an Arabic ي/ك, should find the same row. */
const searchKey = (v: string) => normalizeDigits(v).trim().toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک");
const activity = (o: Order) => o.last_activity_at || o.updated_at;

export default function AdminApp() {
  const { api, profile, loading, offline, refresh } = usePanel();
  const [view, arg, go] = useHashView<View>("dashboard", views);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [users, setUsers] = useState<ProfileWithCount[] | null>(null);
  const [designs, setDesigns] = useState<DemoDesign[] | null>(null);
  const [reads, setReads] = useState<Reads>(null);
  /** null: not loaded yet, or leads.sql has not been run (leadsMissing). */
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [leadsMissing, setLeadsMissing] = useState(false);
  const [visits, setVisits] = useState<VisitStats | null>(null);
  const [error, setError] = useState("");
  const isAdmin = profile?.role === "admin";
  // The owner's own browsing is not a visit: stop counting this browser once an admin has signed in here,
  // and leave out what it was counted for before.
  useEffect(() => {
    if (!isAdmin) return;
    try {
      localStorage.setItem(NO_TRACK_KEY, "1");
      const id = localStorage.getItem(VISITOR_KEY);
      if (isUuid(id)) void api?.adminOwnVisitor?.(id).catch(() => { /* tried again the next time the panel opens */ });
    } catch { /* storage blocked */ }
  }, [api, isAdmin]);

  const load = useCallback(async () => {
    if (!api || !isAdmin) return;
    try {
      const [o, u, seen, d] = await Promise.all([api.adminOrders(), api.adminUsers(), api.reads().catch(() => null), api.adminDesigns().catch(() => [])]);
      setDesigns(d);
      if (api.adminLeads) void api.adminLeads().then(l => { setLeads(l); setLeadsMissing(l === null); }).catch(e => setError(errorMessage(e)));
      else setLeadsMissing(true);
      if (view === "dashboard" && api.adminVisitStats) void api.adminVisitStats(7).then(setVisits).catch(() => { /* the stats page shows the error */ });
      // Most recent activity (message or status change) first.
      setOrders([...o].sort((a, b) => Date.parse(activity(b)) - Date.parse(activity(a)))); setUsers(u); if (seen) setReads(seen); setError("");
    } catch (e) { setError(errorMessage(e)); }
  }, [api, isAdmin, view]);
  // Reload when the admin opens a list, not on every click into an order.
  useEffect(() => { if (view !== "order") void load(); }, [load, view]);
  useEffect(() => { if (view === "order" && orders === null) void load(); }, [load, view, orders]);
  // New orders and customer messages show up without a manual refresh.
  usePolling(useCallback(() => { void load(); }, [load]), 30000, Boolean(api && isAdmin));

  const openOrder = view === "order" ? orders?.find(o => o.id === arg) : undefined;
  const openId = openOrder?.id;
  const openActivity = openOrder ? activity(openOrder) : undefined;
  useEffect(() => {
    if (!api || !openId || !openActivity) return;
    void api.markRead(openId).then(() => {
      const at = new Date(Math.max(Date.now(), Date.parse(openActivity))).toISOString();
      setReads(prev => new Map(prev ?? []).set(openId, at));
    }).catch(() => { /* unread markers are best-effort */ });
  }, [api, openId, openActivity]);

  if (!profile && offline) return <Offline onRetry={() => void refresh()} />;
  if (!profile || !api) return <>{loading && <Loading wait />}<AuthForm api={api} admin /></>;
  if (!isAdmin) return <div className="p-page p-center"><Empty heading title="این بخش فقط برای مدیر سایت است" text={`با حساب ${profile.email} وارد شده‌ای که دسترسی مدیریت ندارد.`}
    action={<div className="p-row"><a className="p-btn p-btn-primary" href={to("/account/")}>رفتن به پنل کاربری</a><button type="button" className="p-btn p-btn-ghost" onClick={async () => { try { await api.signOut(); } catch { /* local fallback */ } await refresh(); clearViewHash(); }}>خروج</button></div>} /></div>;

  const counts = Object.fromEntries(orderStatuses.map(s => [s, orders?.filter(o => o.status === s).length ?? 0])) as Record<OrderStatus, number>;
  const current = openOrder;
  const newLeads = leads?.filter(l => l.status === "new").length ?? 0;
  const unreadCount = orders?.filter(o => isUnread(o, reads, true)).length ?? 0;

  return <Shell title="پنل مدیریت" kicker="مدیریت" profile={profile} active={view === "order" ? "orders" : view} onNav={v => go(v)}
    onSignOut={async () => { try { await api.signOut(); } catch { /* local fallback */ } await refresh(); clearViewHash(); }}
    nav={[
      { id: "dashboard", label: "داشبورد", icon: <LayoutDashboard size={18} /> },
      { id: "orders", label: "سفارش‌ها", icon: <ClipboardList size={18} />, badge: unreadCount },
      { id: "leads", label: "درخواست‌های سایت", icon: <Inbox size={18} />, badge: newLeads },
      { id: "stats", label: "آمار بازدید", icon: <BarChart3 size={18} /> },
      { id: "designs", label: "طرح‌های دموساز", icon: <Palette size={18} /> },
      { id: "users", label: "کاربران", icon: <Users size={18} /> },
    ]}>
    <DemoBanner admin />
    {error && <p className="p-error" role="alert">{error}</p>}

    {view === "dashboard" && <>
      <div className="p-page-head p-page-head-row"><div><h1>داشبورد</h1><p>نمای کلی سفارش‌ها و مشتری‌ها</p></div><button type="button" className="p-btn p-btn-ghost" onClick={() => void load()}><RefreshCw size={16} /> به‌روزرسانی</button></div>
      {newLeads > 0 && <p className="p-notice"><Inbox size={17} /> {nr(newLeads)} درخواست تازه از فرم سایت منتظر جواب است. <button type="button" className="p-link" onClick={() => go("leads")}>دیدن درخواست‌ها <ArrowUpLeft size={15} /></button></p>}
      <div className="p-stats">
        <div className="accent"><small>سفارش تازه</small><strong>{nr(counts.new)}</strong></div>
        <div><small>در حال بررسی / پیش‌فاکتور</small><strong>{nr(counts.reviewing + counts.quoted)}</strong></div>
        <div><small>در حال انجام</small><strong>{nr(counts.in_progress)}</strong></div>
        <div><small>کاربران</small><strong>{nr(users?.length ?? 0)}</strong></div>
      </div>
      {visits && <section className="p-card">
        <div className="p-card-head"><h2>بازدید سایت</h2><button type="button" className="p-link" onClick={() => go("stats")}>آمار کامل <ArrowUpLeft size={15} /></button></div>
        <div className="p-visit-mini">
          <div><small>امروز</small><strong>{nr(visits.today_visitors)}</strong><span>بازدیدکننده</span></div>
          <div><small>۷ روز گذشته</small><strong>{nr(visits.visitors)}</strong><span>بازدیدکننده</span></div>
          <div><small>میانگین ماندن</small><strong>{fmtDuration(visits.avg_session_seconds)}</strong><span>در هر بازدید</span></div>
          <div><small>الان در سایت</small><strong>{nr(visits.online_now)}</strong><span>نفر</span></div>
        </div>
      </section>}
      <section className="p-card">
        <div className="p-card-head"><h2>وضعیت سفارش‌ها</h2></div>
        <div className="p-bars">{orderStatuses.map(s => {
          const total = Math.max(orders?.length ?? 0, 1);
          return <button key={s} type="button" onClick={() => go("orders", s)}>
            <span>{statusLabels[s]}</span><i><em className={`p-status-${s}`} style={{ width: `${(counts[s] / total) * 100}%` }} /></i><b>{nr(counts[s])}</b>
          </button>;
        })}</div>
      </section>
      <section className="p-card">
        <div className="p-card-head"><h2>آخرین سفارش‌ها</h2><button type="button" className="p-link" onClick={() => go("orders")}>همه <ArrowUpLeft size={15} /></button></div>
        <AdminOrderTable orders={orders?.slice(0, 6) ?? null} reads={reads} onOpen={id => go("order", id)} />
      </section>
    </>}

    {view === "orders" && <OrdersView orders={orders} reads={reads} initialStatus={(orderStatuses as readonly string[]).includes(arg) ? arg as OrderStatus : "all"} onOpen={id => go("order", id)} />}

    {view === "order" && (orders === null ? <Loading /> : !current ? <Empty heading title="سفارش پیدا نشد" text="ممکن است حذف شده باشد." action={<button type="button" className="p-btn p-btn-ghost" onClick={() => go("orders")}>همه‌ی سفارش‌ها</button>} /> : <>
      <button type="button" className="p-back" onClick={() => go("orders")}><ArrowRight size={16} /> همه‌ی سفارش‌ها</button>
      <div className="p-detail-grid">
        <div className="p-detail-main">
          <OrderFacts order={current} />
          <ManageOrder key={current.id} order={current} onReload={load} onSave={async (patch, seen) => { await api.adminUpdateOrder(current.id, patch, seen); await load(); }} />
        </div>
        <div className="p-detail-side">
          <section className="p-card p-customer">
            <h2 className="p-h3">مشتری</h2>
            <strong dir="auto">{current.user_id ? current.customer?.full_name || "—" : "حساب مشتری حذف شده است"}</strong>
            {current.customer?.email && <a href={`mailto:${current.customer.email}`} dir="ltr"><Mail size={15} /> {current.customer.email}</a>}
            {current.customer?.phone && <a href={`tel:${current.customer.phone}`} dir="ltr"><Phone size={15} /> {current.customer.phone}</a>}
            {current.customer?.phone && /^(\+98|0)?9\d{9}$/.test(current.customer.phone) && <a href={`https://wa.me/98${current.customer.phone.replace(/^(\+98|0)/, "")}`} target="_blank" rel="noopener noreferrer" dir={DIR}>واتساپ ↗</a>}
            {current.contact_method && <small>ترجیح پیگیری: {shown(current.contact_method)}</small>}
          </section>
          <OrderThread api={api} orderId={current.id} asAdmin onSent={() => void load()} />
        </div>
      </div>
    </>)}

    {view === "leads" && <LeadsView leads={leads} missing={leadsMissing} onStatus={async (id, status) => {
      try { await api.adminSetLeadStatus?.(id, status); await load(); } catch (e) { setError(errorMessage(e)); }
    }} onDelete={async id => {
      try { await api.adminDeleteLead?.(id); await load(); } catch (e) { setError(errorMessage(e)); }
    }} />}

    {view === "stats" && <VisitStatsView api={api} />}

    {view === "designs" && <>
      <div className="p-page-head"><h1>طرح‌های دموساز</h1><p>طرح‌هایی که کاربرهای ثبت‌نام‌شده در دموساز ساخته‌اند؛ مشتری‌های بالقوه‌ای که هنوز سفارش نداده‌اند را از اینجا پیدا کن.</p></div>
      <section className="p-card"><DesignList designs={designs} admin /></section>
    </>}

    {view === "users" && <UsersView users={users} selfId={profile.id} onRole={async (id, role) => {
      try { await api.adminSetRole(id, role); await load(); } catch (e) { setError(errorMessage(e)); }
    }} />}
  </Shell>;
}

function ManageOrder({ order, onSave, onReload }: { order: Order; onSave: (patch: AdminOrderPatch, expectedUpdatedAt: string) => Promise<void>; onReload: () => Promise<void> }) {
  // `base` is the version of the order this form edits. Background reloads refresh it only while
  // the form is untouched, so a save never silently overwrites a change the admin has not seen.
  const [base, setBase] = useState(order);
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [quote, setQuote] = useState(order.quote);
  const [note, setNote] = useState(order.admin_note);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; stale?: boolean } | null>(null);
  const [sync, setSync] = useState<"none" | "reset" | "rebase">("none");
  const quoteRef = useRef<HTMLTextAreaElement>(null);
  const dirty = status !== base.status || quote !== base.quote || note !== base.admin_note;

  useEffect(() => {
    if (order.updated_at === base.updated_at && order.admin_note === base.admin_note) return;
    if (!dirty || sync === "reset") {
      setBase(order); setStatus(order.status); setQuote(order.quote); setNote(order.admin_note); setSync("none");
    } else if (sync === "rebase") {
      // Reloaded after a conflict: keep the admin's edits, now on top of the latest version.
      setBase(order); setSync("none");
      setMsg({ ok: true, text: "نسخه‌ی تازه‌ی سفارش بارگذاری شد و تغییرات تو هنوز اینجاست. وضعیت و پیام‌ها را ببین و دوباره ذخیره کن." });
    }
  }, [order, base, dirty, sync]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (status === "quoted" && !quote.trim() && (base.status !== "quoted" || quote.trim() !== base.quote)) {
      setMsg({ ok: false, text: "برای وضعیت «پیش‌فاکتور» اول متن برآورد زمان و هزینه را بنویس؛ مشتری همین را تأیید می‌کند." });
      quoteRef.current?.focus();
      return;
    }
    setBusy(true); setMsg(null);
    // Send only what changed, so a field nobody touched is never overwritten.
    const patch: AdminOrderPatch = {};
    if (status !== base.status) patch.status = status;
    if (quote.trim() !== base.quote) patch.quote = quote.trim();
    if (note.trim() !== base.admin_note) patch.admin_note = note.trim();
    try { setSync("reset"); await onSave(patch, base.updated_at); setMsg({ ok: true, text: "ذخیره شد؛ مشتری وضعیت تازه را در پنلش می‌بیند." }); }
    catch (err) { setSync("none"); setMsg({ ok: false, text: errorMessage(err), stale: err instanceof PanelError && err.code === "stale" }); }
    setBusy(false);
  }

  async function reload() {
    setSync("rebase"); setMsg(null);
    await onReload();
  }

  return <form className="p-card p-manage" onSubmit={save} noValidate>
    <h2 className="p-h3">مدیریت سفارش</h2>
    <div className="p-field"><span id="manage-status-label">وضعیت</span><div className="p-chips" role="group" aria-labelledby="manage-status-label">{orderStatuses.map(s => <button key={s} type="button" aria-pressed={status === s} className={status === s ? `on p-chip-${s}` : ""} onClick={() => setStatus(s)}>{statusLabels[s]}</button>)}</div></div>
    <label className="p-field"><span>برآورد زمان و هزینه <small>برای مشتری نمایش داده می‌شود{status === "quoted" ? " · لازم" : ""}</small></span><textarea ref={quoteRef} rows={3} value={quote} onChange={e => setQuote(e.target.value)} maxLength={2000} dir="auto" placeholder="مثلاً: ۳ هفته · ۳۵ میلیون تومان در دو قسط"
      aria-invalid={msg && !msg.ok && status === "quoted" && !quote.trim() ? true : undefined} aria-describedby={msg ? "manage-msg" : undefined} /></label>
    <label className="p-field"><span>یادداشت داخلی <small>فقط برای خودت</small></span><textarea rows={2} value={note} onChange={e => setNote(e.target.value)} maxLength={2000} dir="auto" /></label>
    {msg && <p id="manage-msg" className={msg.ok ? "p-notice p-success" : "p-error"} role={msg.ok ? "status" : "alert"}>{msg.text} {msg.stale && <button type="button" className="p-link" onClick={() => void reload()}><RefreshCw size={14} /> بارگذاری نسخه‌ی تازه</button>}</p>}
    <button type="submit" className="p-btn p-btn-primary" disabled={busy || !dirty}><Save size={17} /> {busy ? "در حال ذخیره…" : "ذخیره‌ی تغییرات"}</button>
  </form>;
}

function OrdersView({ orders, reads, initialStatus, onOpen }: { orders: Order[] | null; reads: Reads; initialStatus: OrderStatus | "all"; onOpen: (id: string) => void }) {
  const [status, setStatus] = useState<OrderStatus | "all">(initialStatus);
  const [q, setQ] = useState("");
  useEffect(() => setStatus(initialStatus), [initialStatus]);

  const filtered = useMemo(() => {
    const needle = searchKey(q);
    return (orders ?? []).filter(o => (status === "all" || o.status === status) && (!needle || [o.title, shown(o.project_type), o.id, o.customer?.full_name, o.customer?.email, o.customer?.phone].some(v => v && searchKey(v).includes(needle))));
  }, [orders, status, q]);

  function exportCsv() {
    const head = ["id", "تاریخ", "عنوان", "نوع", "اندازه", "بودجه", "زمان", "وضعیت", "مشتری", "ایمیل", "تلفن", "امکانات", "توضیحات", "برآورد"];
    const rows = filtered.map(o => [o.id, fmtDate(o.created_at), o.title, shown(o.project_type), shown(o.package), shown(o.budget), shown(o.timeline), statusLabels[o.status], o.customer?.full_name, o.customer?.email, o.customer?.phone, o.features.map(shown).join(" | "), o.details, o.quote]);
    saveCsv("orders", head, rows);
  }

  return <>
    <div className="p-page-head p-page-head-row"><div><h1>سفارش‌ها</h1><p>{nr(orders?.length ?? 0)} سفارش</p></div>
      <button type="button" className="p-btn p-btn-ghost" onClick={exportCsv} disabled={!filtered.length}><Download size={16} /> خروجی Excel (CSV)</button></div>
    <div className="p-toolbar">
      <label className="p-search"><Search size={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="جست‌وجو در عنوان، مشتری، ایمیل، تلفن…" aria-label="جست‌وجو" /></label>
      <div className="p-chips" role="group" aria-label="فیلتر وضعیت">
        <button type="button" className={status === "all" ? "on" : ""} aria-pressed={status === "all"} onClick={() => setStatus("all")}>همه ({nr(orders?.length ?? 0)})</button>
        {orderStatuses.map(s => <button key={s} type="button" className={status === s ? "on" : ""} aria-pressed={status === s} onClick={() => setStatus(s)}>{statusLabels[s]} ({nr(orders?.filter(o => o.status === s).length ?? 0)})</button>)}
      </div>
    </div>
    <section className="p-card"><AdminOrderTable orders={orders ? filtered : null} reads={reads} onOpen={onOpen} /></section>
  </>;
}

/** Hands the rows over as a file that Excel opens. */
function saveCsv(name: string, head: string[], rows: unknown[][]) {
  // Customer text could start with = + - @ and run as a formula in Excel; prefix it with ' to keep it text.
  const cell = (c: unknown) => { let v = String(c ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`; return `"${v.replace(/"/g, '""')}"`; };
  const csv = [head, ...rows].map(r => r.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  // Revoking right away can cancel the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function AdminOrderTable({ orders, reads, onOpen }: { orders: Order[] | null; reads: Reads; onOpen: (id: string) => void }) {
  if (!orders) return <p className="p-muted">در حال بارگذاری…</p>;
  if (!orders.length) return <Empty title="سفارشی نیست" text="سفارش‌هایی که مشتری‌ها در پنل کاربری ثبت می‌کنند اینجا می‌آیند." />;
  return <div className="p-table-wrap"><table className="p-table">
    <thead><tr><th>سفارش</th><th>مشتری</th><th>بودجه</th><th>آخرین فعالیت</th><th>وضعیت</th></tr></thead>
    <tbody>{orders.map(o => { const unread = isUnread(o, reads, true); return <tr key={o.id} onClick={() => onOpen(o.id)}>
      <td><button type="button" className="p-row-btn" onClick={e => { e.stopPropagation(); onOpen(o.id); }}><strong>{unread && <UnreadDot />}<bdi dir="auto">{o.title}</bdi></strong><small><bdi dir="ltr">#{shortId(o.id)}</bdi>{o.project_type && <> · {shown(o.project_type)}</>}</small></button></td>
      <td data-label="مشتری">{o.user_id ? <><bdi dir="auto">{o.customer?.full_name || "—"}</bdi><small dir="ltr" className="p-contact">{o.customer?.phone ? <a href={`tel:${o.customer.phone}`}>{o.customer.phone}</a> : o.customer?.email}</small></> : <span className="p-muted">حساب حذف شده</span>}</td>
      <td data-label="بودجه">{shown(o.budget)}</td>
      <td data-label="آخرین فعالیت">{fmtDay(activity(o))}</td>
      <td><StatusBadge status={o.status} /></td>
    </tr>; })}</tbody>
  </table></div>;
}

function UsersView({ users, selfId, onRole }: { users: ProfileWithCount[] | null; selfId: string; onRole: (id: string, role: "admin" | "customer") => void }) {
  const [q, setQ] = useState("");
  const needle = searchKey(q);
  const [smsOnly, setSmsOnly] = useState(false);
  const agreed = (users ?? []).filter(u => u.sms_ok && u.phone).length;
  const list = (users ?? []).filter(u => (!smsOnly || (u.sms_ok && u.phone)) && (!needle || [u.full_name, u.email, u.phone].some(v => v && searchKey(v).includes(needle))));
  return <>
    <div className="p-page-head p-page-head-row"><div><h1>کاربران</h1><p>{nr(users?.length ?? 0)} حساب ثبت‌شده</p></div>
      <button type="button" className="p-btn p-btn-ghost" disabled={!list.length} onClick={() => saveCsv("users", ["نام", "شماره‌ی موبایل", "ایمیل", "اجازه‌ی پیامک", "عضویت"], list.map(u => [u.full_name, u.phone, u.email, u.sms_ok ? "بله" : "نه", fmtDate(u.created_at)]))}><Download size={16} /> خروجی Excel (CSV)</button></div>
    <div className="p-toolbar"><label className="p-search"><Search size={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="جست‌وجوی نام، ایمیل یا تلفن…" aria-label="جست‌وجو" /></label>
      <div className="p-chips" role="group" aria-label="اجازه‌ی پیامک">
        <button type="button" className={smsOnly ? "" : "on"} aria-pressed={!smsOnly} onClick={() => setSmsOnly(false)}>همه ({nr(users?.length ?? 0)})</button>
        <button type="button" className={smsOnly ? "on" : ""} aria-pressed={smsOnly} onClick={() => setSmsOnly(true)}>اجازه‌ی پیامک داده‌اند ({nr(agreed)})</button>
      </div></div>
    <section className="p-card">{!users ? <p className="p-muted">در حال بارگذاری…</p> : !list.length ? <Empty title="کاربری پیدا نشد" text="عبارت دیگری را جست‌وجو کن." /> :
      <div className="p-table-wrap"><table className="p-table p-table-static">
        <thead><tr><th>نام</th><th>تماس</th><th>سفارش‌ها</th><th>عضویت</th><th>نقش</th></tr></thead>
        <tbody>{list.map(u => <tr key={u.id}>
          <td><strong dir="auto">{u.full_name || "—"}</strong></td>
          <td data-label="تماس"><span dir="ltr">{u.email}</span><small dir="ltr">{u.phone}</small>{u.sms_ok && u.phone && <small>اجازه‌ی پیامک دارد</small>}</td>
          <td data-label="سفارش‌ها">{nr(u.order_count)}</td>
          <td data-label="عضویت">{fmtDay(u.created_at)}</td>
          <td>{u.role === "admin" ? <span className="p-role">مدیر</span> : <span className="p-role p-role-customer">مشتری</span>}
            {u.id !== selfId && <button type="button" className="p-mini" onClick={() => { if (window.confirm(u.role === "admin" ? "دسترسی مدیریت این کاربر برداشته شود؟" : "این کاربر مدیر شود؟ به همه‌ی سفارش‌ها و کاربران دسترسی پیدا می‌کند.")) onRole(u.id, u.role === "admin" ? "customer" : "admin"); }}>
              {u.role === "admin" ? <><ShieldOff size={14} /> برداشتن</> : <><ShieldCheck size={14} /> مدیر کن</>}
            </button>}</td>
        </tr>)}</tbody>
      </table></div>}
    </section>
  </>;
}
