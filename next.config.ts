
import type { NextConfig } from "next";

const repo = "/estelle-planner-v2";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  basePath: process.env.GITHUB_ACTIONS ? repo : "",
  assetPrefix: process.env.GITHUB_ACTIONS ? repo : "",
};

export default nextConfig;
