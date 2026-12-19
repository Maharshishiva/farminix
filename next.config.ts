import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  serverExternalPackages: ["pg", "bcryptjs", "razorpay"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
