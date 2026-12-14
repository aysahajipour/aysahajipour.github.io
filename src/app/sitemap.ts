import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { projects } from "@/lib/projects";

export const dynamic = "force-static";

// Only indexable, canonical URLs belong here. The /showcase/* demos are
// fictional businesses marked noindex, so they are deliberately left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${site.url}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    ...projects.map(p => ({ url: `${site.url}/work/${p.slug}/`, lastModified, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${site.url}/demo/`, lastModified, changeFrequency: "monthly", priority: 0.7 },
  ];
}
