import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/EspaceZ',
  images: { unoptimized: true },
};

export default nextConfig;
