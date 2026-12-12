"use client";

import { useEffect, useState } from "react";
import { Inter } from "next/font/google";
import { KnitImagePreview, type KnitStatus } from "@/components/ui/knit-image-preview";
import { useTuned } from "./tuned";

const inter = Inter({ subsets: ["latin"] });
const PACE = [
  { until: 8, step: [3, 5], wait: [150, 300] },
  { until: 48, step: [7, 12], wait: [110, 220] },
  { until: 66, step: [3, 6], wait: [220, 420] },
  { until: 90, step: [6, 10], wait: [120, 240] },
  { until: 99, step: [1, 3], wait: [220, 420] },
  { until: 100, step: [1, 1], wait: [350, 600] },
];
const HOLD_MS = 4000;
const RATIOS: Record<string, { value: string; width: string }> = {
  "1:1": { value: "1 / 1", width: "max-w-[320px]" },
  "3:4": { value: "3 / 4", width: "max-w-[320px]" },
  "9:16": { value: "9 / 16", width: "max-w-[260px]" },
};
const SCENE = "/knit-image-preview/gardener.webp";

type Tune = { status?: KnitStatus; progress?: number; aspectRatio?: string; yarn?: string };

const between = ([low, high]: number[]) => low + Math.random() * (high - low);

export default function Demo() {
  const tuned = useTuned<Tune>();
  const [dismissed, setDismissed] = useState<Tune>();
  const [auto, setAuto] = useState(0);
  const forced: Tune = tuned === dismissed ? {} : tuned;
  const held = forced.status !== undefined || forced.progress !== undefined;
  const progress = forced.progress ?? auto;
  const status = forced.status ?? (progress >= 100 ? "completed" : "generating");
  const ratio = RATIOS[tuned.aspectRatio ?? "1:1"];

  useEffect(() => {
    if (held) return;
    const pace = PACE.find(({ until }) => auto < until);
    const timer = setTimeout(() => setAuto(pace ? Math.min(100, auto + between(pace.step)) : 0), pace ? between(pace.wait) : HOLD_MS);
    return () => clearTimeout(timer);
  }, [held, auto]);

  const retry = () => {
    setDismissed(tuned);
    setAuto(0);
  };

  return (
    <div className={`${inter.className} flex w-full justify-center`}>
      <KnitImagePreview status={status} progress={progress} image={status === "completed" ? SCENE : undefined} colors={tuned.yarn ? { yarn: tuned.yarn } : undefined} aspectRatio={ratio.value} className={ratio.width} onRetry={retry} />
    </div>
  );
}
