import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.shortName} | طراحی سایت و توسعه وب`,
    short_name: site.shortName,
    description: site.description,
    lang: "fa",
    dir: "rtl",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0d0e1a",
    theme_color: "#0d0e1a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      // PNG sizes for launchers that do not take an SVG; the maskable one keeps the letter inside Android's round crop.
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
