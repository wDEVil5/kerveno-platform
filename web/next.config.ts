import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false, // evita que `next dev` regenere AGENTS.md
  cacheComponents: true,
  partialPrefetching: true,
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
