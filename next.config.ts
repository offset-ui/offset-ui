import type { NextConfig } from "next";

const cache = (source: string, value: string) => ({ source, headers: [{ key: "Cache-Control", value }] });

const nextConfig: NextConfig = {
  devIndicators: false,
  headers: async () => [
    cache("/fonts/:file*", "public, max-age=31536000, immutable"),
    cache("/:file(.*\\.(?:svg|png|webp))", "public, max-age=3600, stale-while-revalidate=86400"),
  ],
};

export default nextConfig;
