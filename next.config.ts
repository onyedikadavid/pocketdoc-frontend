import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  eslint: {
    // Allows production builds to successfully complete even if project has ESLint errors
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Ignores TypeScript type errors during build
    ignoreBuildErrors: true,
  },
};

export default nextConfig;