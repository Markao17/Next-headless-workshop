import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  // delete the entire cacheLife block for now
};

export default nextConfig;
