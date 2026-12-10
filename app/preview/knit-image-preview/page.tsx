"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { Inter } from "next/font/google";
import { Squircle } from "@squircle-js/react";
import { KnitImagePreview, type KnitImagePreviewProps } from "@/components/ui/knit-image-preview";
import { cn } from "@/lib/utils";
import { useTuned } from "../tuned";

const inter = Inter({ subsets: ["latin"] });
const PRESETS = [0, 10, 25, 50, 75, 90, 100];
const PACE = [
  { until: 8, step: [3, 5], wait: [150, 300] },
  { until: 48, step: [7, 12], wait: [110, 220] },
  { until: 66, step: [3, 6], wait: [220, 420] },
  { until: 90, step: [6, 10], wait: [120, 240] },
  { until: 99, step: [1, 3], wait: [220, 420] },
  { until: 100, step: [1, 1], wait: [350, 600] },
];
const STALL = { chance: 0.08, wait: [400, 800] };
const RATIOS = [
  { label: "1:1", value: "1 / 1", width: "max-w-[320px]" },
  { label: "3:4", value: "3 / 4", width: "max-w-[320px]" },
  { label: "9:16", value: "9 / 16", width: "max-w-[260px]" },
];
const BUTTON = "h-8 px-2 text-xs";
const CONTROL = `${BUTTON} relative isolate bg-(--ring) text-neutral-700 [--fill:#fff] [--ring:rgb(0_0_0/0.1)] hover:[--ring:rgb(0_0_0/0.3)] aria-pressed:text-white aria-pressed:[--fill:#171717] aria-pressed:[--ring:#171717]`;
const SCENE = "/knit-image-preview/gardener.webp";
const PROMPT = "A bearded gardener in blue boots standing on giant leaves under a clear sky";

function Control({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <Squircle asChild cornerRadius={8}>
      <button type="button" {...props} className={cn(CONTROL, className)}>
        <Squircle asChild cornerRadius={7}>
          <span aria-hidden className="absolute inset-px -z-10 bg-(--fill) transition-colors" />
        </Squircle>
        {children}
      </button>
    </Squircle>
  );
}

const between = ([low, high]: number[]) => low + Math.random() * (high - low);

export default function KnitImagePreviewDemo() {
  const tuned = useTuned<KnitImagePreviewProps>();
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState(55);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const [note, setNote] = useState("");
  const [ratio, setRatio] = useState(RATIOS[0]);
  const done = progress >= 100;
  const status = failed ? "error" : done ? "completed" : "generating";

  useEffect(() => {
    if (!running || failed || done) return;
    const { step, wait } = PACE.find(({ until }) => progress < until)!;
    const stall = Math.random() < STALL.chance ? between(STALL.wait) : 0;
    const timer = setTimeout(() => setProgress((value) => Math.min(100, value + between(step))), between(wait) + stall);
    return () => clearTimeout(timer);
  }, [running, failed, done, progress]);

  const jump = (value: number) => {
    setRunning(false);
    setFailed(false);
    setNote("");
    setProgress(value);
  };
  const retry = () => {
    jump(0);
    setRunning(true);
  };
  const generate = () => {
    setRun((count) => count + 1);
    retry();
  };
  const share = () => {
    const url = new URL(SCENE, location.href).href;
    const sending = navigator.share ? navigator.share({ title: PROMPT, url }) : navigator.clipboard.writeText(url).then(() => setNote("Link copied"));
    sending.catch((error: Error) => setNote(error.name === "AbortError" ? "" : "Couldn’t share the image"));
  };

  return (
    <main data-thumbnail="first" className={`${inter.className} flex min-h-screen flex-col bg-stage min-[560px]:flex-row`}>
      <div className="flex flex-1 items-center justify-center p-5">
        <KnitImagePreview key={run} status={status} progress={unknown ? undefined : progress} image={done ? SCENE : undefined} alt={PROMPT} prompt={PROMPT} onRetry={retry} onShare={share} aspectRatio={ratio.value} className={ratio.width} {...tuned} />
      </div>
      <aside aria-label="Demo controls" className="flex shrink-0 flex-col justify-center gap-3 border-t border-black/5 bg-white p-4 min-[560px]:w-52 min-[560px]:border-l min-[560px]:border-t-0">
        <div role="group" aria-label="Image ratio" className="grid grid-cols-3 gap-1.5 border-b border-black/5 pb-3">
          {RATIOS.map((option) => (
            <Control key={option.label} aria-pressed={ratio === option} onClick={() => setRatio(option)} className="tabular-nums">
              {option.label}
            </Control>
          ))}
        </div>
        <p className="flex items-center justify-between text-xs font-medium text-neutral-900">
          Progress
          <span className="tabular-nums text-neutral-500">{Math.round(progress)}%</span>
        </p>
        <input type="range" aria-label="Generation progress" min={0} max={100} value={Math.round(progress)} onChange={(event) => jump(Number(event.target.value))} className="w-full accent-neutral-900" />
        <div className="grid grid-cols-4 gap-1.5">
          {PRESETS.map((value) => (
            <Control key={value} onClick={() => jump(value)} className="px-0! tabular-nums">
              {value}%
            </Control>
          ))}
        </div>
        <div className="flex flex-col gap-1.5 border-t border-black/5 pt-3">
          <Squircle asChild cornerRadius={8}>
            <button type="button" onClick={generate} className={`${BUTTON} bg-neutral-900 font-medium text-white hover:bg-neutral-700`}>
              Generate
            </button>
          </Squircle>
          <Control aria-pressed={unknown} onClick={() => setUnknown((value) => !value)}>
            Unknown progress
          </Control>
          <Control onClick={() => setFailed(true)}>
            Fail
          </Control>
        </div>
        <p role="status" className="h-4 text-center text-xs text-neutral-500">
          {note}
        </p>
      </aside>
    </main>
  );
}
