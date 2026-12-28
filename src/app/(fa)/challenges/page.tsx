import Link from "next/link";
import { address, breadcrumb, graph, pageMetadata, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import { challenges } from "@/lib/challenges";
import ChallengeList from "./ChallengeList";
import FreeNav from "../free/FreeNav";
import "../free/free.css";
import "./challenges.css";
import { BCP47, DIR, LANG, nr, to } from "@/i18n/edition";

const title = "چالش‌های برنامه‌نویسی با جواب";
const description = "جواب و توضیح کامل کوییزها و چالش‌های «خروجی چیه؟» و «باگ رو پیدا کن» پیج اینستاگرام limestack. اول خودت جواب بده، بعد توضیح را ببین.";

export const metadata = pageMetadata({ path: "/challenges/", title, description });

const jsonLd = graph({
  "@type": "Quiz",
  author: personRef,
  name: title,
  description,
  inLanguage: BCP47,
  url: address("/challenges/"),
  hasPart: challenges.map(c => ({
    "@type": "Question",
    name: c.title,
    text: c.code,
    acceptedAnswer: { "@type": "Answer", text: `${c.options[c.answer]}: ${c.explain}` },
  })),
}, breadcrumb([title, "/challenges/"]));

export default function ChallengesPage() {
  return (
    <main className="free chl" dir={DIR} lang={LANG}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href={to("/free/")}>چیت‌شیت‌های رایگان</Link>
        {site.instagram && <a className="free-nav-extra" href={site.instagram} target="_blank" rel="noopener noreferrer">اینستاگرام</a>}
      </FreeNav>
      <header className="free-head">
        <span className="free-kicker">{nr(challenges.length)} چالش · با جواب و توضیح</span>
        <h1>چالش‌های <em>برنامه‌نویسی</em></h1>
        <p>جواب کوییزها و چالش‌هایی که در اینستاگرام گذاشتیم، این‌جاست. اول خودت یک گزینه را انتخاب کن، بعد ببین درست گفتی یا نه و چرا.</p>
      </header>
      <ChallengeList challenges={challenges} />
      <section className="free-cta">
        <h2>برای کسب‌وکارت سایت می‌خواهی؟</h2>
        <p>طراحی سایت اختصاصی، فروشگاه آنلاین، نوبت‌دهی و چت‌بات هوش مصنوعی. قبل از سفارش، دموی سایتت را همین حالا ببین.</p>
        <div className="free-cta-row">
          <Link prefetch={false} className="free-btn" href={to("/demo/")}>ساخت دموی رایگان</Link>
          <Link prefetch={false} className="free-btn free-btn-ghost" href={to("/price/")}>هزینه‌ی سایتت را حساب کن</Link>
        </div>
      </section>
    </main>
  );
}
