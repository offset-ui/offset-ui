"use client";

import { useEffect, useState } from "react";
import { KnitImagePreview } from "@/components/ui/knit-image-preview";

const PRESETS = [0, 10, 25, 50, 75, 90, 100];
const CHIP = "rounded-full border border-black/10 bg-white px-2 py-1 text-xs text-neutral-700 outline-offset-2 hover:border-black/30 focus-visible:outline-2 aria-pressed:bg-neutral-900 aria-pressed:text-white";
const SCENE = "/knit-image-preview/winter-fox.svg";
const PROMPT = "A red fox in fresh snow beside a lit cabin, under northern lights";

export default function KnitImagePreviewDemo() {
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState(55);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const done = progress >= 100;
  const status = failed ? "error" : done ? "completed" : "generating";

  useEffect(() => {
    if (!running || failed || done) return;
    const timer = setInterval(() => setProgress((value) => Math.min(100, value + 3 + Math.random() * 8)), 600);
    return () => clearInterval(timer);
  }, [running, failed, done]);

  const jump = (value: number) => {
    setRunning(false);
    setFailed(false);
    setProgress(value);
  };
  const retry = () => {
    setFailed(false);
    setProgress(0);
    setRunning(true);
  };

  return (
    <main data-thumbnail="first" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-stage p-4">
      <KnitImagePreview key={run} status={status} progress={unknown ? undefined : progress} image={done ? SCENE : undefined} alt={PROMPT} prompt={PROMPT} onRetry={retry} className="max-w-[320px]" />
      <div className="flex w-full max-w-[340px] flex-col items-center gap-2">
        <input type="range" aria-label="Generation progress" min={0} max={100} value={Math.round(progress)} onChange={(event) => jump(Number(event.target.value))} className="w-full accent-neutral-900" />
        <div className="flex flex-wrap justify-center gap-1.5">
          {PRESETS.map((value) => (
            <button key={value} type="button" onClick={() => jump(value)} className={CHIP}>
              {value}%
            </button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setRun((count) => count + 1);
              retry();
            }}
            className={CHIP}
          >
            Generate
          </button>
          <button type="button" aria-pressed={unknown} onClick={() => setUnknown((value) => !value)} className={CHIP}>
            Unknown progress
          </button>
          <button type="button" onClick={() => setFailed(true)} className={CHIP}>
            Fail
          </button>
        </div>
      </div>
    </main>
  );
}
