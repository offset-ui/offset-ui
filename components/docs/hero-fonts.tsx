"use client";

import { preload } from "react-dom";

const HERO_FONTS = ["/fonts/SFCompactText-Regular.woff2", "/fonts/SFCompactText-HeavyItalic.woff2"];

// A client component, so link prefetches of the home page do not carry these preloads to other pages.
export function HeroFontPreload() {
  HERO_FONTS.forEach((href) => preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" }));
  return null;
}
