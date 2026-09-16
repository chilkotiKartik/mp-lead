import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "http", hostname: "localhost", port: "54321", pathname: "/storage/v1/object/public/**" },
    ],
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    qualities: [60, 75, 90],
  },
  async redirects() {
    return [{ source: "/portal", destination: "/dashboard", permanent: true }];
  },
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
