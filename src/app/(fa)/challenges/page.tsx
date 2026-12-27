import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumb, graph, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import { challenges } from "@/lib/challenges";
import ChallengeList from "./ChallengeList";
import FreeNav from "../free/FreeNav";
import "../free/free.css";
import "./challenges.css";

const title = "چالش‌های برنامه‌نویسی با جواب";
const description = "جواب و توضیح کامل کوییزها و چالش‌های «خروجی چیه؟» و «باگ رو پیدا کن» پیج اینستاگرام limestack. اول خودت جواب بده، بعد توضیح را ببین.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/challenges/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/challenges/", title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

const jsonLd = graph({
  "@type": "Quiz",
  author: personRef,
  name: title,
  description,
  inLanguage: "fa",
  url: `${site.url}/challenges/`,
  hasPart: challenges.map(c => ({
    "@type": "Question",
    name: c.title,
    text: c.code,
    acceptedAnswer: { "@type": "Answer", text: `${c.options[c.answer]}: ${c.explain}` },
  })),
}, breadcrumb([title, "/challenges/"]));

export default function ChallengesPage() {
  return (
    <main className="free chl" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href="/free/">چیت‌شیت‌های رایگان</Link>
        {site.instagram && <a className="free-nav-extra" href={site.instagram} target="_blank" rel="noopener noreferrer">اینستاگرام</a>}
      </FreeNav>
      <header className="free-head">
        <span className="free-kicker">{challenges.length.toLocaleString("fa-IR")} چالش · با جواب و توضیح</span>
        <h1>چالش‌های <em>برنامه‌نویسی</em></h1>
        <p>جواب کوییزها و چالش‌هایی که در اینستاگرام گذاشتیم، این‌جاست. اول خودت یک گزینه را انتخاب کن، بعد ببین درست گفتی یا نه و چرا.</p>
      </header>
      <ChallengeList challenges={challenges} />
      <section className="free-cta">
        <h2>برای کسب‌وکارت سایت می‌خواهی؟</h2>
        <p>طراحی سایت اختصاصی، فروشگاه آنلاین، نوبت‌دهی و چت‌بات هوش مصنوعی. قبل از سفارش، دموی سایتت را همین حالا ببین.</p>
        <div className="free-cta-row">
          <Link prefetch={false} className="free-btn" href="/demo/">ساخت دموی رایگان</Link>
          <Link prefetch={false} className="free-btn free-btn-ghost" href="/price/">هزینه‌ی سایتت را حساب کن</Link>
        </div>
      </section>
    </main>
  );
}
