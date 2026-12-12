"use client";

import { startTransition, useContext, useEffect, useRef, useState } from "react";
import { DEMOS } from "@/components/demos";
import { Tuned } from "@/components/demos/tuned";
import { previewPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

const FILL = 0.86;
const MOUNT_GAP_MS = 60;

let queue = Promise.resolve();
const nextTurn = () => (queue = queue.then(() => new Promise<void>((done) => setTimeout(done, MOUNT_GAP_MS))));

export function DemoStage({ slug, maxScale = 1, className }: { slug: string; maxScale?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [fitted, setFitted] = useState(false);
  const demo = DEMOS[slug];

  useEffect(() => {
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        view.disconnect();
        nextTurn().then(() => startTransition(() => setNear(true)));
      },
      { rootMargin: "300px" },
    );
    view.observe(box.current!);
    return () => view.disconnect();
  }, []);

  useEffect(() => {
    if (!content.current) return;
    const fit = () => {
      const { offsetWidth: width, offsetHeight: height } = content.current!;
      if (!height || !box.current!.clientWidth) return;
      content.current!.style.scale = String(Math.min(maxScale, (box.current!.clientWidth * FILL) / width, (box.current!.clientHeight * FILL) / height));
      setFitted(true);
    };
    const size = new ResizeObserver(fit);
    size.observe(box.current!);
    size.observe(content.current);
    return () => size.disconnect();
  }, [maxScale]);

  return (
    <div ref={box} className={cn("relative size-full overflow-hidden", className)}>
      {demo ? (
        <div ref={content} style={{ width: demo.width, maxWidth: "100%" }} className={cn("absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 justify-center transition-opacity duration-500 motion-reduce:transition-none", fitted ? "opacity-100" : "opacity-0")}>
          {near && <demo.Demo />}
        </div>
      ) : (
        near && <PageDemo slug={slug} />
      )}
    </div>
  );
}

function PageDemo({ slug }: { slug: string }) {
  const tuned = useContext(Tuned);
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) frame.current!.contentWindow!.dispatchEvent(new CustomEvent("tune", { detail: tuned }));
  }, [loaded, tuned]);

  return <iframe ref={frame} src={previewPath(slug)} title={`${slug} demo`} onLoad={() => setLoaded(true)} className={cn("size-full border-0 transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")} />;
}
