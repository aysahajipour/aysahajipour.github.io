import type { Metadata } from "next";
import { getDictionary, languageAlternates, localePath, type Locale } from "@/i18n";
import { BCP47, LANG, LTR, NUMBERS, OG, to } from "@/i18n/edition";
import { packages, tierPrices, usdOf, type PackageId } from "./packages";
import { projects } from "./projects";
import { sharePicture } from "./share";
import { site } from "./site";
import { woodzy } from "./woodzy";

/** The full address of a page in this language. */
export const address = (path: string) => `${site.url}${to(path)}`;

/** Title, description, addresses in every language and the share picture of a content page. */
export function pageMetadata({ path, title, description, image = sharePicture(LANG), size = [1200, 630] }: { path: string; title: string; description: string; image?: string; size?: [number, number] }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: to(path), languages: languageAlternates(path) },
    openGraph: { type: "website", locale: OG, url: to(path), title, description, images: [{ url: image, width: size[0], height: size[1] }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: { index: true, follow: true },
  };
}

/** The name as this language writes it. */
export const author = LTR ? site.nameEn : LANG === "ar" ? site.nameAr : site.name;

/** JSON-LD helpers shared by the content pages. */
export const personRef = { "@id": `${site.url}/#person` };

export const breadcrumb = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[site.shortName, "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: address(path) })),
});

export const faqSchema = (path: string, items: [q: string, a: string][]) => ({
  "@type": "FAQPage", "@id": `${address(path)}#faq`, inLanguage: BCP47,
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

/** "From" price of a package. Schema.org needs an ISO currency, so Toman becomes rial (×10); outside Iran it is dollars. */
export const packageOffer = (id: PackageId, path: string) => ({
  "@type": "Offer", name: packages[LANG].items.find(p => p.id === id)!.name, url: address(path),
  priceSpecification: { "@type": "PriceSpecification", minPrice: LANG === "fa" ? tierPrices[id] * 10 : usdOf(id), priceCurrency: LANG === "fa" ? "IRR" : "USD" },
});

/** When the price and business guides were last read through. */
export const guidesRead = "2026-12-28";
export const bylineOf = (date: string) => `نوشته‌ی ${author}، به‌روزرسانی ${new Date(date).toLocaleDateString(NUMBERS, { dateStyle: "long", timeZone: "UTC" })}`;
export const guideByline = bylineOf(guidesRead);
export const guidePage = (path: string, name: string, description: string, image = sharePicture(LANG), date = guidesRead) => ({
  "@type": "WebPage", "@id": `${address(path)}#page`, url: address(path), name, description, inLanguage: BCP47, author: personRef, publisher: personRef,
  dateModified: date, primaryImageOfPage: `${site.url}${image}`, isPartOf: { "@id": `${site.url}/#website` },
});

/** The sites that are online today, so a search or AI engine that only reads the home page knows what has been built. */
export const liveSites = (lang: Locale) => {
  const all = [
    ...projects.map(p => {
      const page = `${site.url}${localePath(lang, `/work/${p.slug}/`)}`;
      return { "@type": "CreativeWork", "@id": `${page}#work`, name: p.name, description: getDictionary(lang).projects[p.slug]?.summary ?? p.summary, url: page, sameAs: p.url, creator: personRef };
    }),
    { "@type": "WebSite", "@id": `${woodzy.url}#website`, name: woodzy.name, description: woodzy.kind[lang], url: woodzy.url, inLanguage: "fa-IR", creator: personRef },
  ];
  return { "@type": "ItemList", "@id": `${site.url}${localePath(lang, "/")}#live-sites`, numberOfItems: all.length, itemListElement: all.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })) };
};

export const graph = (...nodes: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
