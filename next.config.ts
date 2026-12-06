import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sweph is a native Node addon: load it with require at runtime.
  serverExternalPackages: ["sweph"],
  // Ship the Swiss Ephemeris data files with the calculation route.
  outputFileTracingIncludes: {
    "/api/kundali": ["./ephe/**/*"],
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
