import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '139.84.154.247',
        port: '4000',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: '139.84.154.247',
        port: '4000',
        pathname: '/images/**',
      },
    ],
    unoptimized: false, // Allow optimization for better performance
  },
};

export default nextConfig;
