"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpLeft, ClipboardList, Download, LayoutDashboard, Mail, Phone, RefreshCw, Save, Search, ShieldCheck, ShieldOff, Users } from "lucide-react";
import { orderStatuses, statusLabels, type Order, type OrderStatus, type ProfileWithCount } from "@/lib/panel/types";
import AuthForm from "@/app/_panel/AuthForm";
import OrderThread from "@/app/_panel/OrderThread";
import { OrderFacts } from "@/app/_panel/OrderDetails";
import { DemoBanner, Empty, errorMessage, fmtDate, fmtDay, Loading, Shell, shortId, StatusBadge, useHashView, usePanel } from "@/app/_panel/ui";

type View = "dashboard" | "orders" | "order" | "users";

export default function AdminApp() {
  const { api, profile, loading, refresh } = usePanel();
  const [view, arg, go] = useHashView<View>("dashboard");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [users, setUsers] = useState<ProfileWithCount[] | null>(null);
  const [error, setError] = useState("");
  const isAdmin = profile?.role === "admin";

  const load = useCallback(async () => {
    if (!api || !isAdmin) return;
    try {
      const [o, u] = await Promise.all([api.adminOrders(), api.adminUsers()]);
      setOrders(o); setUsers(u); setError("");
    } catch (e) { setError(errorMessage(e)); }
  }, [api, isAdmin]);
  useEffect(() => { void load(); }, [load, view]);

  if (loading || !api) return <Loading />;
  if (!profile) return <AuthForm api={api} admin />;
  if (!isAdmin) return <div className="p-page p-center"><Empty title="این بخش فقط برای مدیر سایت است" text={`با حساب ${profile.email} وارد شده‌ای که دسترسی مدیریت ندارد.`}
    action={<div className="p-row"><a className="p-btn p-btn-primary" href="/account/">رفتن به پنل کاربری</a><button type="button" className="p-btn p-btn-ghost" onClick={async () => { await api.signOut(); await refresh(); }}>خروج</button></div>} /></div>;

  const counts = Object.fromEntries(orderStatuses.map(s => [s, orders?.filter(o => o.status === s).length ?? 0])) as Record<OrderStatus, number>;
  const current = view === "order" ? orders?.find(o => o.id === arg) : undefined;

  return <Shell title="پنل مدیریت" kicker="ADMIN" profile={profile} active={view === "order" ? "orders" : view} onNav={v => go(v)}
    onSignOut={async () => { await api.signOut(); await refresh(); window.location.hash = ""; }}
    nav={[
      { id: "dashboard", label: "داشبورد", icon: <LayoutDashboard size={18} /> },
      { id: "orders", label: "سفارش‌ها", icon: <ClipboardList size={18} />, badge: counts.new },
      { id: "users", label: "کاربران", icon: <Users size={18} /> },
    ]}>
    <DemoBanner admin />
    {error && <p className="p-error" role="alert">{error}</p>}

    {view === "dashboard" && <>
      <div className="p-page-head p-page-head-row"><div><h1>داشبورد</h1><p>نمای کلی سفارش‌ها و مشتری‌ها</p></div><button type="button" className="p-btn p-btn-ghost" onClick={() => void load()}><RefreshCw size={16} /> به‌روزرسانی</button></div>
      <div className="p-stats">
        <div className="accent"><small>سفارش تازه</small><strong>{counts.new.toLocaleString("fa-IR")}</strong></div>
        <div><small>در حال بررسی / پیش‌فاکتور</small><strong>{(counts.reviewing + counts.quoted).toLocaleString("fa-IR")}</strong></div>
        <div><small>در حال انجام</small><strong>{counts.in_progress.toLocaleString("fa-IR")}</strong></div>
        <div><small>کاربران</small><strong>{(users?.length ?? 0).toLocaleString("fa-IR")}</strong></div>
      </div>
      <section className="p-card">
        <div className="p-card-head"><h2>وضعیت سفارش‌ها</h2></div>
        <div className="p-bars">{orderStatuses.map(s => {
          const total = Math.max(orders?.length ?? 0, 1);
          return <button key={s} type="button" onClick={() => go("orders", s)}>
            <span>{statusLabels[s]}</span><i><em className={`p-status-${s}`} style={{ width: `${(counts[s] / total) * 100}%` }} /></i><b>{counts[s].toLocaleString("fa-IR")}</b>
          </button>;
        })}</div>
      </section>
      <section className="p-card">
        <div className="p-card-head"><h2>آخرین سفارش‌ها</h2><button type="button" className="p-link" onClick={() => go("orders")}>همه <ArrowUpLeft size={15} /></button></div>
        <AdminOrderTable orders={orders?.slice(0, 6) ?? null} onOpen={id => go("order", id)} />
      </section>
    </>}

    {view === "orders" && <OrdersView orders={orders} initialStatus={(orderStatuses as readonly string[]).includes(arg) ? arg as OrderStatus : "all"} onOpen={id => go("order", id)} />}

    {view === "order" && (orders === null ? <Loading /> : !current ? <Empty title="سفارش پیدا نشد" text="ممکن است حذف شده باشد." /> : <>
      <button type="button" className="p-back" onClick={() => go("orders")}><ArrowRight size={16} /> همهٔ سفارش‌ها</button>
      <div className="p-detail-grid">
        <div className="p-detail-main">
          <ManageOrder key={current.id} order={current} onSave={async patch => { await api.adminUpdateOrder(current.id, patch); await load(); }} />
          <OrderFacts order={current} />
        </div>
        <div className="p-detail-side">
          <section className="p-card p-customer">
            <h3>مشتری</h3>
            <strong>{current.customer?.full_name || "—"}</strong>
            {current.customer?.email && <a href={`mailto:${current.customer.email}`} dir="ltr"><Mail size={15} /> {current.customer.email}</a>}
            {current.customer?.phone && <a href={`tel:${current.customer.phone}`} dir="ltr"><Phone size={15} /> {current.customer.phone}</a>}
            <small>ترجیح پیگیری: {current.contact_method}</small>
          </section>
          <OrderThread api={api} orderId={current.id} asAdmin />
        </div>
      </div>
    </>)}

    {view === "users" && <UsersView users={users} selfId={profile.id} onRole={async (id, role) => {
      try { await api.adminSetRole(id, role); await load(); } catch (e) { setError(errorMessage(e)); }
    }} />}
  </Shell>;
}

function ManageOrder({ order, onSave }: { order: Order; onSave: (patch: { status: OrderStatus; quote: string; admin_note: string }) => Promise<void> }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [quote, setQuote] = useState(order.quote);
  const [note, setNote] = useState(order.admin_note);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const dirty = status !== order.status || quote !== order.quote || note !== order.admin_note;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try { await onSave({ status, quote: quote.trim(), admin_note: note.trim() }); setMsg({ ok: true, text: "ذخیره شد؛ مشتری وضعیت تازه را در پنلش می‌بیند." }); }
    catch (err) { setMsg({ ok: false, text: errorMessage(err) }); }
    setBusy(false);
  }

  return <form className="p-card p-manage" onSubmit={save}>
    <h3>مدیریت سفارش</h3>
    <div className="p-field"><span>وضعیت</span><div className="p-chips">{orderStatuses.map(s => <button key={s} type="button" aria-pressed={status === s} className={status === s ? `on p-chip-${s}` : ""} onClick={() => setStatus(s)}>{statusLabels[s]}</button>)}</div></div>
    <label className="p-field"><span>برآورد زمان و هزینه <small>برای مشتری نمایش داده می‌شود</small></span><textarea rows={3} value={quote} onChange={e => setQuote(e.target.value)} maxLength={2000} placeholder="مثلاً: ۳ هفته · ۳۵ میلیون تومان در دو قسط" /></label>
    <label className="p-field"><span>یادداشت داخلی <small>فقط برای خودت</small></span><textarea rows={2} value={note} onChange={e => setNote(e.target.value)} maxLength={2000} /></label>
    {msg && <p className={msg.ok ? "p-notice p-success" : "p-error"} role="status">{msg.text}</p>}
    <button type="submit" className="p-btn p-btn-primary" disabled={busy || !dirty}><Save size={17} /> {busy ? "در حال ذخیره…" : "ذخیرهٔ تغییرات"}</button>
  </form>;
}

function OrdersView({ orders, initialStatus, onOpen }: { orders: Order[] | null; initialStatus: OrderStatus | "all"; onOpen: (id: string) => void }) {
  const [status, setStatus] = useState<OrderStatus | "all">(initialStatus);
  const [q, setQ] = useState("");
  useEffect(() => setStatus(initialStatus), [initialStatus]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (orders ?? []).filter(o => (status === "all" || o.status === status) && (!needle || [o.title, o.project_type, o.id, o.customer?.full_name, o.customer?.email, o.customer?.phone].some(v => v?.toLowerCase().includes(needle))));
  }, [orders, status, q]);

  function exportCsv() {
    const head = ["id", "تاریخ", "عنوان", "نوع", "اندازه", "بودجه", "زمان", "وضعیت", "مشتری", "ایمیل", "تلفن", "امکانات", "توضیحات", "برآورد"];
    const rows = filtered.map(o => [o.id, fmtDate(o.created_at), o.title, o.project_type, o.package, o.budget, o.timeline, statusLabels[o.status], o.customer?.full_name, o.customer?.email, o.customer?.phone, o.features.join(" | "), o.details, o.quote]);
    const csv = [head, ...rows].map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return <>
    <div className="p-page-head p-page-head-row"><div><h1>سفارش‌ها</h1><p>{(orders?.length ?? 0).toLocaleString("fa-IR")} سفارش</p></div>
      <button type="button" className="p-btn p-btn-ghost" onClick={exportCsv} disabled={!filtered.length}><Download size={16} /> خروجی Excel (CSV)</button></div>
    <div className="p-toolbar">
      <label className="p-search"><Search size={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="جست‌وجو در عنوان، مشتری، ایمیل، تلفن…" aria-label="جست‌وجو" /></label>
      <div className="p-chips">
        <button type="button" className={status === "all" ? "on" : ""} aria-pressed={status === "all"} onClick={() => setStatus("all")}>همه</button>
        {orderStatuses.map(s => <button key={s} type="button" className={status === s ? "on" : ""} aria-pressed={status === s} onClick={() => setStatus(s)}>{statusLabels[s]}</button>)}
      </div>
    </div>
    <section className="p-card"><AdminOrderTable orders={orders ? filtered : null} onOpen={onOpen} /></section>
  </>;
}

function AdminOrderTable({ orders, onOpen }: { orders: Order[] | null; onOpen: (id: string) => void }) {
  if (!orders) return <p className="p-muted">در حال بارگذاری…</p>;
  if (!orders.length) return <Empty title="سفارشی نیست" text="سفارش‌هایی که مشتری‌ها در پنل کاربری ثبت می‌کنند اینجا می‌آیند." />;
  return <div className="p-table-wrap"><table className="p-table">
    <thead><tr><th>سفارش</th><th>مشتری</th><th>بودجه</th><th>تاریخ</th><th>وضعیت</th></tr></thead>
    <tbody>{orders.map(o => <tr key={o.id} onClick={() => onOpen(o.id)} tabIndex={0} onKeyDown={e => { if (e.key === "Enter") onOpen(o.id); }}>
      <td><strong>{o.title}</strong><small>#{shortId(o.id)} · {o.project_type}</small></td>
      <td>{o.customer?.full_name || "—"}<small dir="ltr">{o.customer?.email}</small></td>
      <td>{o.budget}</td>
      <td>{fmtDay(o.created_at)}</td>
      <td><StatusBadge status={o.status} /></td>
    </tr>)}</tbody>
  </table></div>;
}

function UsersView({ users, selfId, onRole }: { users: ProfileWithCount[] | null; selfId: string; onRole: (id: string, role: "admin" | "customer") => void }) {
  const [q, setQ] = useState("");
  const list = (users ?? []).filter(u => !q.trim() || [u.full_name, u.email, u.phone].some(v => v.toLowerCase().includes(q.trim().toLowerCase())));
  return <>
    <div className="p-page-head"><h1>کاربران</h1><p>{(users?.length ?? 0).toLocaleString("fa-IR")} حساب ثبت‌شده</p></div>
    <div className="p-toolbar"><label className="p-search"><Search size={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="جست‌وجوی نام، ایمیل یا تلفن…" aria-label="جست‌وجو" /></label></div>
    <section className="p-card">{!users ? <p className="p-muted">در حال بارگذاری…</p> : !list.length ? <Empty title="کاربری پیدا نشد" text="عبارت دیگری را جست‌وجو کن." /> :
      <div className="p-table-wrap"><table className="p-table p-table-static">
        <thead><tr><th>نام</th><th>تماس</th><th>سفارش‌ها</th><th>عضویت</th><th>نقش</th></tr></thead>
        <tbody>{list.map(u => <tr key={u.id}>
          <td><strong>{u.full_name || "—"}</strong></td>
          <td><span dir="ltr">{u.email}</span><small dir="ltr">{u.phone}</small></td>
          <td>{u.order_count.toLocaleString("fa-IR")}</td>
          <td>{fmtDay(u.created_at)}</td>
          <td>{u.role === "admin" ? <span className="p-role">مدیر</span> : <span className="p-role p-role-customer">مشتری</span>}
            {u.id !== selfId && <button type="button" className="p-mini" onClick={() => { if (window.confirm(u.role === "admin" ? "دسترسی مدیریت این کاربر برداشته شود؟" : "این کاربر مدیر شود؟ به همهٔ سفارش‌ها و کاربران دسترسی پیدا می‌کند.")) onRole(u.id, u.role === "admin" ? "customer" : "admin"); }}>
              {u.role === "admin" ? <><ShieldOff size={14} /> برداشتن</> : <><ShieldCheck size={14} /> مدیر کن</>}
            </button>}</td>
        </tr>)}</tbody>
      </table></div>}
    </section>
  </>;
}
