import { Suspense } from "react";
import DemoBuilder from "./DemoBuilder";
import DemoGate from "./DemoGate";
import { address, breadcrumb, graph, pageMetadata, personRef } from "@/lib/seo";
import FirstLook from "./FirstLook";
import { AllKinds, StudioFrame, TemplateGrid } from "./StudioChrome";
import { BCP47 } from "@/i18n/edition";

const title = "ساخت دموی سایت";
const description = "دموی سایت رستوران، کلینیک، فروشگاه، املاک، هتل یا آموزشگاهت را ببین؛ برای هر کسب‌وکار سه طراحی متفاوت، با اسم خودت و زنده روی گوشی و کامپیوتر.";

export const metadata = pageMetadata({ path: "/demo/", title, description });

const jsonLd = graph(
  { "@type": "WebApplication", "@id": `${address("/demo/")}#app`, name: title, description, url: address("/demo/"), inLanguage: BCP47, applicationCategory: "DesignApplication", operatingSystem: "Web", isAccessibleForFree: true, author: personRef },
  breadcrumb([title, "/demo/"]),
);

/**
 * The builder reads its settings from the URL, so it renders only in the browser.
 * The static HTML is the gate with the first step and its real links, so the page has content without JavaScript;
 * where the gate is off, this fallback takes that place.
 */
function DemoIntro() {
  return <StudioFrame step="pick" busy><section className="studio-page"><FirstLook /><AllKinds /><TemplateGrid /></section></StudioFrame>;
}

export default function DemoPage() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /><DemoGate><Suspense fallback={<DemoIntro />}><DemoBuilder /></Suspense></DemoGate></>;
}
