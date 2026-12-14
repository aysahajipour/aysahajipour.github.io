import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Only indexable, canonical URLs belong here. The /showcase/* demos are
// fictional businesses marked noindex, so they are deliberately left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${site.url}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/demo/`, lastModified, changeFrequency: "monthly", priority: 0.7 },
  ];
}
