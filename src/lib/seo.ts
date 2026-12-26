import { packages, tierPrices, type PackageId } from "./packages";
import { site } from "./site";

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

export const graph = (...nodes: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
