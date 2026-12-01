import type { NextConfig } from "next";

// Old URLs from earlier versions of the site.
const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/experience", destination: "/work", permanent: true },
      { source: "/contact", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
