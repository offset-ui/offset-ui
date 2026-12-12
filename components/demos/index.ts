import type { ComponentType } from "react";
import dynamic from "next/dynamic";

const load = (demo: () => Promise<{ default: ComponentType }>, width: number) => ({ Demo: dynamic(demo, { ssr: false }), width });

export const DEMOS: Record<string, ReturnType<typeof load>> = {
  "knit-image-preview": load(() => import("./knit-image-preview"), 320),
  "hanging-profile-cards": load(() => import("./hanging-profile-cards"), 720),
  "memory-camera": load(() => import("./memory-camera"), 300),
  checklist: load(() => import("./checklist"), 260),
  "grab-toggle": load(() => import("./grab-toggle"), 140),
  "isometric-keyboard": load(() => import("./isometric-keyboard"), 512),
  "share-panel": load(() => import("./share-panel"), 373),
  "dynamic-metrics-chart": load(() => import("./dynamic-metrics-chart"), 525),
  "imposter-captcha": load(() => import("./imposter-captcha"), 378),
};
