"use client";

import { startTransition, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DEMOS } from "@/components/demos";
import { Tuned } from "@/components/demos/tuned";
import { previewPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

const FILL = 0.86;
const MOUNT_GAP_MS = 60;

let queue = Promise.resolve();
const nextTurn = () => (queue = queue.then(() => new Promise<void>((done) => setTimeout(done, MOUNT_GAP_MS))));

// `eager` is for the full viewer: mount at once and show with no fade. Cards on the home wall stay lazy and fade in.
export function DemoStage({ slug, maxScale = 1, eager = false, className }: { slug: string; maxScale?: number; eager?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);
  const demo = DEMOS[slug];

  useEffect(() => {
    if (eager) return;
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
  }, [eager]);

  useLayoutEffect(() => {
    if (!content.current) return;
    const fit = () => {
      const { offsetWidth: width, offsetHeight: height } = content.current!;
      if (!height || !box.current!.clientWidth) return;
      content.current!.style.scale = String(Math.min(maxScale, (box.current!.clientWidth * FILL) / width, (box.current!.clientHeight * FILL) / height));
      content.current!.dataset.fitted = "";
    };
    const size = new ResizeObserver(fit);
    size.observe(box.current!);
    size.observe(content.current);
    // Also fit the moment the demo mounts, which a view transition's pause on rendering would otherwise hold back.
    const mounted = new MutationObserver(fit);
    mounted.observe(content.current, { childList: true });
    return () => {
      size.disconnect();
      mounted.disconnect();
    };
  }, [maxScale]);

  return (
    <div ref={box} data-demo={demo ? "inline" : "page"} className={cn("relative size-full overflow-hidden", className)}>
      {demo ? (
        <div ref={content} style={{ width: demo.width, maxWidth: "100%" }} className={cn("absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 justify-center opacity-0 data-fitted:opacity-100", eager ? "[view-transition-name:demo]" : "transition-opacity duration-500 motion-reduce:transition-none")}>
          {near && <demo.Demo />}
        </div>
      ) : (
        near && <PageDemo slug={slug} eager={eager} />
      )}
    </div>
  );
}

function PageDemo({ slug, eager }: { slug: string; eager: boolean }) {
  const tuned = useContext(Tuned);
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) frame.current!.contentWindow!.dispatchEvent(new CustomEvent("tune", { detail: tuned }));
  }, [loaded, tuned]);

  return <iframe ref={frame} src={previewPath(slug)} title={`${slug} demo`} onLoad={() => setLoaded(true)} className={cn("size-full border-0", !eager && "transition-opacity duration-500", loaded || eager ? "opacity-100" : "opacity-0")} />;
}
