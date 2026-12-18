import type { NextConfig } from "next";
import path from "node:path";

const threeEntry = path.join(process.cwd(), "lib/threeEntry.mjs");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    resolveAlias: {
      three: "./lib/threeEntry.mjs",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      three: threeEntry,
    };
    return config;
  },
};

export default nextConfig;
