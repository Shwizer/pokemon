import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
};
export default nextConfig;
