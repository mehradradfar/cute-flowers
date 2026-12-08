import type { NextConfig } from "next";

// PREVIEW_EXPORT=1 builds a static copy of the site (used for design previews).
// Production runs as a normal Next.js server in front of the Django API.
const isExport = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  images: { unoptimized: isExport },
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
