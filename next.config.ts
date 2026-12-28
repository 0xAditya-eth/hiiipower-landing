import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shared Wrapped cards render their OG image on request, so the function
  // needs the fonts and logo that lib/og-card reads from disk.
  outputFileTracingIncludes: {
    "/wrapped": ["./assets/og-fonts/**", "./public/icon2-inverted.png"],
    "/wrapped/**": ["./assets/og-fonts/**", "./public/icon2-inverted.png"],
  },
  async headers() {
    return [
      {
        source: "/ai-or-not/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
