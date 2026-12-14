import type { MetadataRoute } from "next";
import { previewPath, thumbnailPagePath } from "@/lib/routes";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: [previewPath(""), thumbnailPagePath("")] }, sitemap: `${SITE.url}/sitemap.xml` };
}
