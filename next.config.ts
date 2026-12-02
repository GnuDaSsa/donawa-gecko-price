import type { NextConfig } from "next";

import { listingImageHosts } from "./lib/image-hosts";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value: "geolocation=(self), camera=(), microphone=()",
          },
        ],
      },
    ];
  },
  images: {
    // Cloudflare Workers Free에서 별도 Cloudflare Images 요금제 없이 원본 이미지를 직접 전달한다.
    unoptimized: true,
    remotePatterns: [
      ...listingImageHosts.map((hostname) => ({
        protocol: "https" as const,
        hostname,
        port: "",
        pathname: "/**",
        search: "",
      })),
      {
        protocol: "https",
        hostname: "www.zooseyo.com",
        port: "8443",
        pathname: "/z_cate_list_image/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
