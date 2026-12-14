import Link from "next/link";
import { ArrowUpLeft, ClipboardCheck, MessagesSquare, PenLine, UserRound } from "lucide-react";
import "./order-callout.css";

const steps = [
  { icon: <UserRound size={20} />, title: "حساب بساز", text: "با ایمیل در کمتر از یک دقیقه." },
  { icon: <PenLine size={20} />, title: "سفارش را ثبت کن", text: "نوع پروژه، امکانات و بودجه را در سه قدم انتخاب کن." },
  { icon: <ClipboardCheck size={20} />, title: "برآورد بگیر", text: "زمان و هزینه را در پنلت می‌بینی و تأیید می‌کنی." },
  { icon: <MessagesSquare size={20} />, title: "پیگیری کن", text: "وضعیت هر مرحله و پیام‌ها همیشه در دسترس است." },
];

/** The clear, always-visible way to place an order. */
export default function OrderCallout() {
  return <section className="order-callout" id="order" aria-labelledby="order-callout-title">
    <div className="v2-wrap order-callout-box">
      <div className="order-callout-copy">
        <span className="order-callout-label">ثبت سفارش آنلاین</span>
        <h2 id="order-callout-title">سفارشت را ثبت کن، <em>مرحله‌به‌مرحله پیگیری کن.</em></h2>
        <p>در پنل کاربری سفارش می‌دهی، برآورد زمان و هزینه را می‌گیری و تا تحویل، وضعیت کار و پیام‌ها را یک‌جا می‌بینی.</p>
        <div className="order-callout-actions">
          <Link href="/account/#new" className="v2-primary">ثبت سفارش <ArrowUpLeft size={18} /></Link>
          <Link href="/account/" className="v2-ghost">ورود به پنل کاربری</Link>
        </div>
      </div>
      <ol className="order-callout-steps">{steps.map((s, i) => <li key={s.title}>
        <span className="order-callout-icon">{s.icon}</span>
        <div><small>{(i + 1).toLocaleString("fa-IR")}</small><strong>{s.title}</strong><p>{s.text}</p></div>
      </li>)}</ol>
    </div>
  </section>;
}

export function OrderFab() {
  return <Link href="/account/#new" className="order-fab">ثبت سفارش <ArrowUpLeft size={17} /></Link>;
}
