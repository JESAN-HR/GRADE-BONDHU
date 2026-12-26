import { publicDocuments } from "./src/infoWeb.tsx";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.tools/**",
        "**/.vercel/**",
        "**/references/**",
        "**/artifacts/**",
        "**/academic-record.md",
        "**/*.vault",
      ],
    },
  },
  plugins: [
    react(),
    publicDocuments(),
    VitePWA({
      injectRegister: false,
      registerType: "prompt",
      manifest: {
        name: "Grade Bondhu",
        short_name: "Grade Bondhu",
        description: "Offline GPA and CGPA planner",
        background_color: "#ffffff",
        theme_color: "#171717",
        start_url: "/",
        display: "standalone",
        icons: [192, 512].map((size) => ({
          src: "/icon-" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
          purpose: size === 512 ? "maskable any" : "any",
        })),
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ["**/*.{html,css,js,svg,png,jpg,woff2,txt,webmanifest}"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [
          /^\/api(?:\/|$)/,
          /^\/(?:bn\/)?(?:about|privacy-policy|delete-data)(?:\.html)?(?:\?|$)/,
        ],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: { target: "es2022" },
  test: { include: ["tests/**/*.test.{ts,tsx}"] },
});
