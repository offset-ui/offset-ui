"use client";

import { useRef, useState } from "react";
import { previewPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

const FRAME = "absolute left-0 top-0 border-0 transition-opacity duration-300";
const FIT = {
  zoomed: { frame: "h-[200%] w-[200%] origin-top-left scale-50", fillWidth: 0.78, fillHeight: 0.78, maxZoom: 3, settleTries: 20 },
  calm: { frame: "size-full", fillWidth: 0.66, fillHeight: 0.78, maxZoom: 0.85, settleTries: 2 },
};
const SKIP_FIT_PAGES = 4;
const SETTLE_MS = 150;

type Playable = Window & typeof globalThis;

type Area = { left: number; right: number; top: number; bottom: number };

const union = (areas: Area[]): Area => ({
  left: Math.min(...areas.map((r) => r.left)),
  right: Math.max(...areas.map((r) => r.right)),
  top: Math.min(...areas.map((r) => r.top)),
  bottom: Math.max(...areas.map((r) => r.bottom)),
});

function clippedArea(win: Playable, el: Element, root: Element): Area {
  const { left, right, top, bottom } = el.getBoundingClientRect();
  let area = { left, right, top, bottom };
  for (let ancestor = el.parentElement; ancestor && root.contains(ancestor) && el !== root; ancestor = ancestor === root ? null : ancestor.parentElement) {
    if (win.getComputedStyle(ancestor).overflow === "visible") continue;
    const box = ancestor.getBoundingClientRect();
    area = { left: Math.max(area.left, box.left), right: Math.min(area.right, box.right), top: Math.max(area.top, box.top), bottom: Math.min(area.bottom, box.bottom) };
  }
  return area;
}

function paintedArea(win: Playable, root: Element): Area | null {
  const rects = [root, ...root.querySelectorAll("*")]
    .filter((el) => {
      const style = win.getComputedStyle(el);
      const visible = style.visibility !== "hidden" && style.opacity !== "0";
      const paints =
        el.matches("img, svg, canvas, video") ||
        style.backgroundImage !== "none" ||
        style.backgroundColor !== "rgba(0, 0, 0, 0)" ||
        parseFloat(style.borderTopWidth) > 0 ||
        [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      return visible && paints;
    })
    .map((el) => clippedArea(win, el, root))
    .filter((r) => r.right > r.left && r.bottom > r.top);
  return rects.length ? union(rects) : null;
}

const measure = (win: Playable) => [...(win.document.querySelector("main")?.children ?? [])].map((child) => paintedArea(win, child)).filter((area) => area !== null);

const snapshot = (win: Playable) => JSON.stringify([win.innerWidth, win.innerHeight, ...measure(win).map((area) => Object.values(area).map(Math.round))]);

const pause = (win: Playable) => new Promise((resolve) => win.setTimeout(resolve, SETTLE_MS));

async function measureSettled(win: Playable, tries: number) {
  while (!("ready" in win.document.documentElement.dataset)) await pause(win);
  let last = snapshot(win);
  for (let tried = 0; tried < tries; tried++) {
    await pause(win);
    const next = snapshot(win);
    if (next === last) break;
    last = next;
  }
  return measure(win);
}

function fitToFrame(win: Playable, areas: Area[], { fillWidth, fillHeight, maxZoom }: (typeof FIT)["calm"]) {
  const { documentElement, body } = win.document;
  const main = win.document.querySelector("main");
  if (!main || !areas.length) return;
  let area = union(areas);
  if (area.bottom - area.top > win.innerHeight * SKIP_FIT_PAGES) {
    const size = `${100 / maxZoom}%`;
    if (maxZoom < 1) Object.assign((win.frameElement as HTMLElement).style, { width: size, height: size, scale: String(maxZoom), transformOrigin: "0 0" });
    return;
  }
  const firstOnly = areas.length > 1 && (main.dataset.thumbnail === "first" || area.bottom - area.top > win.innerHeight * fillHeight);
  if (firstOnly) area = areas[0];
  const { left, right, top, bottom } = area;
  const zoom = Math.min(maxZoom, (win.innerWidth * fillWidth) / (right - left), (win.innerHeight * fillHeight) / (bottom - top));
  const [x, y] = [(left + right) / 2, (top + bottom) / 2];
  const page = main.getBoundingClientRect();
  const background = win.getComputedStyle(main).backgroundColor;
  for (const el of [documentElement, body]) {
    el.style.background = background;
    el.style.overflow = "hidden";
  }
  if (firstOnly) [...main.children].slice(1).forEach((el) => ((el as HTMLElement).style.visibility = "hidden"));
  main.style.transformOrigin = `${x - page.left}px ${y - page.top}px`;
  main.style.transform = `translate(${win.innerWidth / 2 - x}px, ${win.innerHeight / 2 - y}px) scale(${zoom})`;
}

export function LiveThumbnail({ slug, title = "", size = "zoomed" }: { slug: string; title?: string; size?: keyof typeof FIT }) {
  const [ready, setReady] = useState(false);
  const started = useRef(false);

  async function settle(frame: HTMLIFrameElement) {
    if (started.current) return;
    started.current = true;
    const win = frame.contentWindow as Playable;
    await win.document.fonts.ready;
    const areas = await measureSettled(win, FIT[size].settleTries);
    if (!frame.isConnected) return;
    fitToFrame(win, areas, FIT[size]);
    setReady(true);
  }

  return (
    <iframe
      ref={(frame) => {
        if (frame?.contentWindow?.location.pathname === previewPath(slug) && frame.contentDocument?.readyState === "complete") settle(frame);
      }}
      src={previewPath(slug)}
      scrolling="no"
      title={title}
      tabIndex={-1}
      onLoad={(e) => settle(e.currentTarget)}
      className={cn(FRAME, FIT[size].frame, ready ? "opacity-100" : "opacity-0")}
    />
  );
}
