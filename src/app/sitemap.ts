import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { guidesRead } from "@/lib/seo";
import { projects } from "@/lib/projects";
import { businessPages } from "@/lib/businessPages";
import { guides } from "@/lib/guides";
import { languageAlternates, localePath, locales } from "@/i18n";

export const dynamic = "force-static";

const absolute = (languages: Record<string, string>) => Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, `${site.url}${v}`]));

// Only indexable, canonical URLs belong here. The /showcase/* demos are
// fictional businesses marked noindex, so they are deliberately left out.
// Only the guides carry a date, the day they were last read through: a build-time stamp on every URL teaches crawlers to ignore it.
// Every page exists in fa, en, fr and ar.
export default function sitemap(): MetadataRoute.Sitemap {
  const localized = (path: string, priority: number, more: { changeFrequency?: "weekly" | "yearly"; lastModified?: string } = {}) => locales.map(lang => ({
    url: `${site.url}${localePath(lang, path)}`,
    changeFrequency: "monthly" as const,
    ...more,
    priority: lang === "fa" ? priority : Math.round(priority * 9) / 10,
    alternates: { languages: absolute(languageAlternates(path)) },
  }));
  return [
    ...localized("/", 1),
    ...projects.flatMap(p => localized(`/work/${p.slug}/`, 0.8)),
    ...localized("/website/", 0.8, { lastModified: guidesRead }),
    ...businessPages.flatMap(b => localized(`/website/${b.slug}/`, 0.8, { lastModified: guidesRead })),
    ...localized("/guide/", 0.7, { lastModified: guides.map(g => g.date ?? guidesRead).sort().at(-1) }),
    ...guides.flatMap(g => localized(`/guide/${g.slug}/`, 0.7, { lastModified: g.date ?? guidesRead })),
    ...localized("/demo/", 0.7),
    ...localized("/free/", 0.7),
    ...localized("/price/", 0.7, { lastModified: guidesRead }),
    ...localized("/challenges/", 0.6, { changeFrequency: "weekly" }),
    ...localized("/code/", 0.6),
    ...localized("/privacy/", 0.2, { changeFrequency: "yearly" }),
    ...localized("/terms/", 0.2, { changeFrequency: "yearly" }),
  ];
}
