import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sweph is a native Node addon: load it with require at runtime.
  serverExternalPackages: ["sweph"],
  // Ship the Swiss Ephemeris data files with the calculation route.
  outputFileTracingIncludes: {
    // node-gyp-build picks the .node binary at runtime, so the tracer misses it.
    "/api/kundali": [
      "./ephe/**/*",
      "./node_modules/sweph/prebuilds/linux-x64/**/*",
      "./node_modules/sweph/build/Release/*.node",
      "./node_modules/node-gyp-build/**/*",
    ],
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
