import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page here is per-user and data-driven, so we render dynamically
  // and do not use Cache Components.
  cacheComponents: false,
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: { bodySizeLimit: "20mb" },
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
