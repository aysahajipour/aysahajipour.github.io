import type { Metadata } from "next";
import { Suspense } from "react";
import DemoBuilder from "./DemoBuilder";
import DemoGate from "./DemoGate";
import { breadcrumb, graph, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import { PickIntro, StudioFrame, TemplateGrid } from "./StudioChrome";

const title = "ساخت دموی سایت";
const description = "دموی سایت رستوران، کلینیک، فروشگاه، املاک، هتل یا آموزشگاهت را ببین؛ برای هر کسب‌وکار سه طراحی متفاوت، با اسم خودت و زنده روی گوشی و کامپیوتر.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/demo/", title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

const jsonLd = graph(
  { "@type": "WebApplication", "@id": `${site.url}/demo/#app`, name: title, description, url: `${site.url}/demo/`, inLanguage: "fa-IR", applicationCategory: "DesignApplication", operatingSystem: "Web", isAccessibleForFree: true, author: personRef },
  breadcrumb([title, "/demo/"]),
);

/**
 * The builder reads its settings from the URL, so it renders only in the browser.
 * The fallback is the static HTML: the first step with real links, so the page has content without JavaScript.
 */
function DemoIntro() {
  return <StudioFrame step="pick" busy><section className="studio-page"><PickIntro /><TemplateGrid /></section></StudioFrame>;
}

export default function DemoPage() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /><Suspense fallback={<DemoIntro />}><DemoGate><DemoBuilder /></DemoGate></Suspense></>;
}
