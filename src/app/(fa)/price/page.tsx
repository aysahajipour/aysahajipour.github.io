import type { Metadata } from "next";
import Link from "next/link";
import { businessPages } from "@/lib/businessPages";
import { breadcrumb, faqSchema, graph, packageOffer, personRef, guideByline, guidePage } from "@/lib/seo";
import { site } from "@/lib/site";
import PackageTable from "../website/PackageTable";
import PriceCalculator from "./PriceCalculator";
import FreeNav from "../free/FreeNav";
import "../free/free.css";
import "../website/website.css";
import "./price.css";

const title = "هزینه‌ی طراحی سایت؛ قیمت شروع و محاسبه‌ی آنلاین";
const description = "به چهار سؤال ساده جواب بده تا ببینی کسب‌وکارت چه سایتی لازم دارد، از چند تومان شروع می‌شود و چقدر طول می‌کشد. رایگان و بدون ثبت‌نام.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/price/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/price/", title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

const factors: [string, string][] = [
  ["تعداد صفحه و زبان", "هر صفحه‌ی متفاوت طراحی و محتوای خودش را می‌خواهد. زبان دوم هم یعنی همه‌ی متن‌ها و منوها دو بار آماده شوند."],
  ["کاری که سایت انجام می‌دهد", "معرفی کسب‌وکار ساده‌ترین حالت است. رزرو، پرداخت و حساب کاربری بخش‌هایی دارند که دیده نمی‌شوند ولی باید ساخته و آزمایش شوند."],
  ["وصل شدن به سیستم‌های دیگر", "اتصال به حسابداری، انبار یا سرویس پیامک به کیفیت همان سیستم هم بستگی دارد، برای همین اول بررسی می‌شود."],
  ["آماده بودن محتوا", "وقتی متن، عکس و لوگو آماده باشد، کار زودتر تمام می‌شود."],
];

const faq: [string, string][] = [
  ["چه هزینه‌هایی جدا از ساخت سایت است؟", "دامنه، هاست یا سرور و سرویس‌هایی مثل پنل پیامک هزینه‌ی جدا دارند و بهتر است به نام خودت باشند. قبل از شروع می‌گویم پروژه‌ات کدام‌ها را لازم دارد."],
  ["قیمت وسط کار عوض می‌شود؟", "نه، تا وقتی محدوده‌ی کار همان باشد. قیمت قطعی و زمان تحویل پیش از شروع کتبی اعلام می‌شود. اگر بخش تازه‌ای خواستی، قیمتش را جدا می‌گویم و بعد از تأیید تو شروع می‌کنم."],
  ["پرداخت چطور است؟", "کارت‌به‌کارت. پروژه‌های بزرگ‌تر به چند مرحله تقسیم می‌شوند و هر مرحله را جدا تأیید می‌کنی."],
  ["می‌توانم با بسته‌ی کوچک شروع کنم و بعد بزرگش کنم؟", "بله. هر بسته همه‌ی امکانات بسته‌ی قبلی را دارد، پس می‌توانی از صفحه‌ی معرفی شروع کنی و بعداً پنل یا سیستم آنلاین را اضافه کنی."],
];

const jsonLd = graph(
  guidePage("/price/", "هزینه‌ی طراحی سایت", description),
  { "@type": "Service", "@id": `${site.url}/price/#service`, name: "طراحی سایت", description, url: `${site.url}/price/`, provider: personRef, areaServed: { "@type": "Country", name: "Iran" }, offers: (["landing", "business", "platform"] as const).map(id => packageOffer(id, "/price/")) },
  breadcrumb(["هزینه‌ی طراحی سایت", "/price/"]),
  faqSchema("/price/", faq),
);

export default function PricePage() {
  return (
    <main className="free price" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href="/free/">چیت‌شیت‌های رایگان</Link>
      </FreeNav>
      <header className="free-head">
        <span className="free-kicker">۴ سؤال · ۳۰ ثانیه · رایگان</span>
        <h1>هزینه‌ی <em>سایتت</em> را حساب کن</h1>
        <p>بگو چه کسب‌وکاری داری و سایت قرار است چه کاری برایت بکند. همین‌جا می‌بینی کدام بسته مناسبت است، از چند شروع می‌شود و چقدر طول می‌کشد.</p>
      </header>
      <PriceCalculator whatsapp={site.whatsapp} instagram={site.instagram} />
      <div className="site-body price-guide">
        <section>
          <h2>طراحی سایت چقدر هزینه دارد؟</h2>
          <p className="site-caption">{guideByline}</p>
          <PackageTable rows={[["landing", "می‌خواهی کارت معرفی شود و مشتری تماس بگیرد."], ["business", "چند صفحه می‌خواهی و محتوا را خودت عوض می‌کنی."], ["platform", "فروش، رزرو یا نوبت‌دهی آنلاین لازم داری."]]}/>
          <p className="site-caption">این‌ها قیمت شروع‌اند. پروژه‌های تخصصی بعد از بررسی رایگان قیمت می‌گیرند.</p>
        </section>
        <section><h2>چه چیزی قیمت را بالا و پایین می‌برد؟</h2><div className="site-needs">{factors.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div></section>
        <section className="site-faq"><h2>سؤال‌های رایج درباره‌ی هزینه</h2>{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
        <nav aria-labelledby="price-by-business"><h2 id="price-by-business">راهنمای هر کسب‌وکار</h2><ul className="site-more">{businessPages.map(b => <li key={b.slug}><Link prefetch={false} href={`/website/${b.slug}/`}>{b.name}</Link></li>)}</ul></nav>
      </div>
      <section className="free-cta">
        <h2>قیمت قطعی می‌خواهی؟</h2>
        <p>در چند خط بنویس چه سایتی لازم داری. نیازت را رایگان بررسی می‌کنم و ظرف ۲۴ ساعت قیمت قطعی می‌گیری.</p>
        <div className="free-cta-row"><a className="free-btn" href="/#project-brief">ثبت درخواست</a><Link prefetch={false} className="free-btn free-btn-ghost" href="/demo/">اول دموی سایتت را ببین</Link></div>
      </section>
    </main>
  );
}
