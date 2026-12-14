import type { MetadataRoute } from "next";
import { COMPONENTS } from "@/lib/registry";
import { componentPath, componentsPath, docsPath, homePath, infoPaths } from "@/lib/routes";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [homePath, componentsPath, docsPath, ...COMPONENTS.map(({ slug }) => componentPath(slug)), ...Object.values(infoPaths)].map((path) => ({ url: `${SITE.url}${path}` }));
}
