import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Persian and the /en/, /fr/, /ar/ pages use separate root layouts, so the 404 page is global.
  // inlineCss stays off: inlined, the CSS was shipped twice (in <style> and again as text in the RSC payload),
  // doubling the home HTML to ~510 KB and adding ~150 ms of blocking time on mobile. Linked stylesheets are
  // cached across pages and measured better overall (Lighthouse mobile: perf 92 → 97, TBT 330 → 190 ms).
  experimental: { globalNotFound: true, inlineCss: false },
  ...(process.env.GITHUB_PAGES === "true"
    ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } }
    : {}),
};

export default nextConfig;
