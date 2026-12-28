import { getDictionary, localePath, type Locale } from "@/i18n";
import { packages, tierPrices, type PackageId } from "./packages";
import { projects } from "./projects";
import { site } from "./site";
import { woodzy } from "./woodzy";

/** JSON-LD helpers shared by the Persian content pages. */
export const personRef = { "@id": `${site.url}/#person` };

export const breadcrumb = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[site.shortName, "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${path}` })),
});

export const faqSchema = (path: string, items: [q: string, a: string][]) => ({
  "@type": "FAQPage", "@id": `${site.url}${path}#faq`, inLanguage: "fa-IR",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

/** "From" price of a package. Schema.org needs an ISO currency, so Toman becomes rial (×10). */
export const packageOffer = (id: PackageId, path: string) => ({
  "@type": "Offer", name: packages.fa.items.find(p => p.id === id)!.name, url: `${site.url}${path}`,
  priceSpecification: { "@type": "PriceSpecification", minPrice: tierPrices[id] * 10, priceCurrency: "IRR" },
});

/** When the price and business guides were last read through. Shown on the page too: change both here. */
export const guidesRead = { iso: "2026-12-28", shown: "۷ دی ۱۴۰۵" };
export const guideByline = `نوشته‌ی ${site.name}، به‌روزرسانی ${guidesRead.shown}`;
export const guidePage = (path: string, name: string, description: string, image = "/opengraph-image.png") => ({
  "@type": "WebPage", "@id": `${site.url}${path}#page`, url: `${site.url}${path}`, name, description, inLanguage: "fa-IR", author: personRef, publisher: personRef,
  dateModified: guidesRead.iso, primaryImageOfPage: `${site.url}${image}`, isPartOf: { "@id": `${site.url}/#website` },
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
