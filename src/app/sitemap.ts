import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { guidesRead } from "@/lib/seo";
import { projects } from "@/lib/projects";
import { businessPages } from "@/lib/businessPages";
import { languageAlternates, localePath, locales } from "@/i18n";

export const dynamic = "force-static";

const absolute = (languages: Record<string, string>) => Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, `${site.url}${v}`]));

// Only indexable, canonical URLs belong here. The /showcase/* demos are
// fictional businesses marked noindex, so they are deliberately left out.
// Only the guides carry a date, the day they were last read through: a build-time stamp on every URL teaches crawlers to ignore it.
// Every page except the Persian-only demo studio (and the Persian order panel) exists in fa, en, fr and ar.
export default function sitemap(): MetadataRoute.Sitemap {
  const localized = (path: string, priority: number) => locales.map(lang => ({
    url: `${site.url}${localePath(lang, path)}`,
    changeFrequency: "monthly" as const,
    priority: lang === "fa" ? priority : Math.round(priority * 9) / 10,
    alternates: { languages: absolute(languageAlternates(path)) },
  }));
  return [
    ...localized("/", 1),
    ...projects.flatMap(p => localized(`/work/${p.slug}/`, 0.8)),
    { url: `${site.url}/website/`, lastModified: guidesRead.iso, changeFrequency: "monthly", priority: 0.8 },
    ...businessPages.map(b => ({ url: `${site.url}/website/${b.slug}/`, lastModified: guidesRead.iso, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${site.url}/demo/`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/free/`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/price/`, lastModified: guidesRead.iso, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/challenges/`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${site.url}/code/`, changeFrequency: "monthly", priority: 0.6 },
    ...localized("/privacy/", 0.2).map(e => ({ ...e, changeFrequency: "yearly" as const })),
    ...localized("/terms/", 0.2).map(e => ({ ...e, changeFrequency: "yearly" as const })),
  ];
}
