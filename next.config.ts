import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Persian and the /en/, /fr/, /ar/ pages use separate root layouts, so the 404 page is global.
  // inlineCss: the page's CSS ships inside the HTML, so first-time visitors on slow
  // connections are not blocked by a chain of stylesheet requests (better LCP).
  experimental: { globalNotFound: true, inlineCss: true },
  ...(process.env.GITHUB_PAGES === "true"
    ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } }
    : {}),
};

export default nextConfig;
