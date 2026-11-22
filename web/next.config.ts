import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false, // evita que `next dev` regenere AGENTS.md
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: "6mb" } }, // subida de imágenes del portafolio (máx. 5 MB)
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ],
    }];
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
