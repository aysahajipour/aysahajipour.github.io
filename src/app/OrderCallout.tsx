import Link from "next/link";
import { ArrowUpLeft, ClipboardCheck, MessagesSquare, PenLine, UserRound } from "lucide-react";
import type { Dictionary } from "@/i18n";
import "./order-callout.css";
import { orderHref, panelEnabled } from "@/lib/panel/backend";

const icons = [UserRound, PenLine, ClipboardCheck, MessagesSquare];

/** The clear, always-visible way to place an order (the panel itself is in Persian). */
export default function OrderCallout({ t, note }: { t: Dictionary["order"]; note?: React.ReactNode }) {
  return <section className="order-callout" id="order" aria-labelledby="order-callout-title">
    <div className="v2-wrap order-callout-box">
      <div className="order-callout-copy">
        <span className="order-callout-label">{t.label}</span>
        <h2 id="order-callout-title">{t.titleA} <em>{t.titleB}</em></h2>
        <p>{t.body}</p>
        <div className="order-callout-actions">
          <Link prefetch={false} href={orderHref} className="v2-primary">{t.cta} {note} <ArrowUpLeft size={18} /></Link>
          {panelEnabled && <Link prefetch={false} href="/account/" className="v2-ghost">{t.login}</Link>}
        </div>
      </div>
      <ol className="order-callout-steps">{t.steps.map((s, i) => {
        const Icon = icons[i];
        return <li key={s.title}>
          <span className="order-callout-icon" aria-hidden="true"><Icon size={20} /></span>
          <div><small>{i + 1}</small><strong>{s.title}</strong><p>{s.text}</p></div>
        </li>;
      })}</ol>
    </div>
  </section>;
}

export function OrderFab({ label }: { label: string }) {
  return <Link prefetch={false} href={orderHref} className="order-fab">{label} <ArrowUpLeft size={17} /></Link>;
}
