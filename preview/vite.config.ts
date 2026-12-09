import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import path from "node:path";

const fe = path.resolve(__dirname, "../frontend");

export default defineConfig({
  base: "./",
  // the artifact viewer blocks outside frames, so the preview shows the drawn map instead of Google Maps
  define: { "process.env.NEXT_PUBLIC_PREVIEW": JSON.stringify("1") },
  publicDir: path.join(fe, "public"),
  plugins: [
    {
      // public files must load relative to the page in the preview
      name: "relative-public",
      enforce: "pre",
      transform(code, id) {
        if (!id.startsWith(path.join(fe, "src"))) return;
        return code.replace(/(["'`])\/(images|video)\//g, "$1./$2/");
      },
    },
    react(),
    tailwind(),
  ],
  resolve: {
    alias: [
      { find: "next/link", replacement: path.resolve(__dirname, "shims/link.tsx") },
      { find: "next/image", replacement: path.resolve(__dirname, "shims/image.tsx") },
      { find: "next/navigation", replacement: path.resolve(__dirname, "shims/navigation.ts") },
      { find: "@", replacement: path.join(fe, "src") },
    ],
    dedupe: ["react", "react-dom", "motion", "lucide-react", "lenis"],
  },
  build: { outDir: "dist", emptyOutDir: true, assetsDir: "assets", chunkSizeWarningLimit: 2000 },
});
