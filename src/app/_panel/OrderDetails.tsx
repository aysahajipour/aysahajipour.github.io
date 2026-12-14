import { Check, X } from "lucide-react";
import { statusHints, statusLabels, type Order, type OrderStatus } from "@/lib/panel/types";
import { fmtDate, shortId, StatusBadge } from "./ui";

const flow: OrderStatus[] = ["new", "reviewing", "quoted", "in_progress", "delivered"];

export function StatusTrack({ status }: { status: OrderStatus }) {
  if (status === "cancelled") return <div className="p-track p-track-cancelled"><X size={16} /> {statusHints.cancelled}</div>;
  const at = flow.indexOf(status);
  return <ol className="p-track" aria-label="مراحل سفارش">
    {flow.map((s, i) => <li key={s} className={i < at ? "done" : i === at ? "on" : ""} aria-current={i === at ? "step" : undefined}>
      <b>{i < at ? <Check size={12} /> : (i + 1).toLocaleString("fa-IR")}</b><span>{statusLabels[s]}</span>
    </li>)}
  </ol>;
}

export function OrderFacts({ order }: { order: Order }) {
  return <section className="p-card p-facts">
    <header><div><small>سفارش #{shortId(order.id)}</small><h2>{order.title}</h2></div><StatusBadge status={order.status} /></header>
    <StatusTrack status={order.status} />
    {order.status !== "cancelled" && <p className="p-hint">{statusHints[order.status]}</p>}
    {order.quote && <div className="p-quote"><small>برآورد زمان و هزینه</small><p>{order.quote}</p></div>}
    <dl>
      <div><dt>نوع پروژه</dt><dd>{order.project_type}</dd></div>
      <div><dt>اندازه</dt><dd>{order.package}</dd></div>
      <div><dt>بودجه</dt><dd>{order.budget}</dd></div>
      <div><dt>زمان‌بندی</dt><dd>{order.timeline}</dd></div>
      <div><dt>راه پیگیری</dt><dd>{order.contact_method}</dd></div>
      <div><dt>ثبت</dt><dd>{fmtDate(order.created_at)}</dd></div>
      {order.features.length > 0 && <div className="wide"><dt>امکانات</dt><dd className="p-tags">{order.features.map(f => <span key={f}>{f}</span>)}</dd></div>}
      {order.details && <div className="wide"><dt>توضیحات</dt><dd className="p-pre">{order.details}</dd></div>}
    </dl>
  </section>;
}
