import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Persian and the /en/, /fr/, /ar/ pages use separate root layouts, so the 404 page is global.
  experimental: { globalNotFound: true },
  ...(process.env.GITHUB_PAGES === "true"
    ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } }
    : {}),
};

export default nextConfig;
