import type { NextConfig } from "next";

// PREVIEW_EXPORT=1 builds a static copy of the site (used for design previews).
// Production runs as a normal Next.js server in front of the Django API.
const isExport = process.env.PREVIEW_EXPORT === "1";
const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
// Product photos uploaded in the Django admin are served from the API's /media/.
const isLocalApi = !!api && /\/\/(localhost|127\.0\.0\.1)/.test(api);

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  images: {
    unoptimized: isExport || isLocalApi,
    remotePatterns: api ? [new URL(`${api}/media/**`)] : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
