import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old Express app has its own lockfile one level up.
  turbopack: { root: __dirname },
};

export default nextConfig;
