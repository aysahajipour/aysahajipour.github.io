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
    <header><div><small>سفارش <bdi dir="ltr">#{shortId(order.id)}</bdi>{order.project_type && <> · {order.project_type}</>}</small><h1 dir="auto">{order.title}</h1></div><StatusBadge status={order.status} /></header>
    <StatusTrack status={order.status} />
    {order.status !== "cancelled" && <p className="p-hint">{statusHints[order.status]}</p>}
    {order.accepted_at && <div className="p-quote p-quote-accepted"><small>برآورد تأییدشده · {fmtDate(order.accepted_at)}</small><p dir="auto">{order.accepted_quote || order.quote}</p></div>}
    {order.quote && (!order.accepted_at || order.quote !== order.accepted_quote) && <div className="p-quote"><small>{order.accepted_at ? "برآورد فعلی (بعد از تأیید تغییر کرده)" : "برآورد زمان و هزینه"}</small><p dir="auto">{order.quote}</p></div>}
    <dl>
      {([["نوع پروژه", order.project_type], ["اندازه", order.package], ["بودجه", order.budget], ["زمان‌بندی", order.timeline], ["راه پیگیری", order.contact_method]] as const)
        .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      <div><dt>ثبت</dt><dd>{fmtDate(order.created_at)}</dd></div>
      {order.features.length > 0 && <div className="wide"><dt>امکانات</dt><dd className="p-tags">{order.features.map(f => <span key={f}>{f}</span>)}</dd></div>}
      {order.details && <div className="wide"><dt>توضیحات</dt><dd className="p-pre" dir="auto">{order.details}</dd></div>}
    </dl>
  </section>;
}
