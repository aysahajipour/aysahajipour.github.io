import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import PriceCalculator from "./PriceCalculator";
import "../free/free.css";
import "./price.css";

const title = "هزینه‌ی طراحی سایتت را حساب کن";
const description = "به چهار سؤال ساده جواب بده تا ببینی کسب‌وکارت چه سایتی لازم دارد، از چند تومان شروع می‌شود و چقدر طول می‌کشد. رایگان و بدون ثبت‌نام.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/price/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/price/", title, description },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export default function PricePage() {
  return (
    <main className="free price" dir="rtl" lang="fa">
      <nav className="free-nav" aria-label="ناوبری">
        <Link prefetch={false} href="/">limestack.dev</Link>
        <Link prefetch={false} href="/free/">چیت‌شیت‌های رایگان</Link>
      </nav>
      <header className="free-head">
        <span className="free-kicker">۴ سؤال · ۳۰ ثانیه · رایگان</span>
        <h1>هزینه‌ی <em>سایتت</em> را حساب کن</h1>
        <p>بگو چه کسب‌وکاری داری و سایت قرار است چه کاری برایت بکند. همین‌جا می‌بینی کدام بسته مناسبت است، از چند شروع می‌شود و چقدر طول می‌کشد.</p>
      </header>
      <PriceCalculator whatsapp={site.whatsapp} instagram={site.instagram} />
    </main>
  );
}
