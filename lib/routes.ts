import { SITE } from "@/lib/site";

export const infoPaths = { about: "/about", contact: "/contact", privacy: "/privacy", terms: "/terms" } as const;
export const homePath = "/";
export const componentsPath = "/components";
export const docsPath = "/docs";
export const componentPath = (slug: string) => `${componentsPath}/${slug}`;
export const previewPath = (slug: string) => `/preview/${slug}`;
export const thumbnailPath = (slug: string) => `/thumbnails/${slug}.webp`;
export const thumbnailPagePath = (slug: string) => `/thumbnail/${slug}`;
export const aiPath = (slug: string) => `${componentPath(slug)}/ai`;
export const componentUrl = (slug: string) => `${SITE.url}${componentPath(slug)}`;
