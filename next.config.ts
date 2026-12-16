import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [{
      source: "/media-static/:asset",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.base44.com",
      },
      {
        // Vercel Blob (zdjęcia i filmy strony)
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      ...["images.ctfassets.net", "images.eu.ctfassets.net", "assets.ctfassets.net", "assets.eu.ctfassets.net",
        "downloads.ctfassets.net", "downloads.eu.ctfassets.net"].map((hostname) => ({
        protocol: "https" as const,
        hostname,
        pathname: "/**",
      })),
    ],
  },
};

export default nextConfig;
