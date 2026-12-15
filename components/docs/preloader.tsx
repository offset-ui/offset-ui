"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { BRAND } from "@/lib/brand";

const OUTLINE =
  "M10 0C13.74 0 15.61 0 17 0.8C17.91 1.33 18.67 2.09 19.2 3C20 4.39 20 6.26 20 10C20 13.74 20 15.61 19.2 17C18.67 17.91 17.91 18.67 17 19.2C15.61 20 13.74 20 10 20C6.26 20 4.39 20 3 19.2C2.09 18.67 1.33 17.91 0.8 17C0 15.61 0 13.74 0 10C0 6.26 0 4.39 0.8 3C1.33 2.09 2.09 1.33 3 0.8C4.39 0 6.26 0 10 0Z";
const BASE = 3.6;
const FINAL = 640;
const HOLE = [7.5, 7.8];
const S_CURVE = [0.65, 0, 0.35, 1] as const;
const RISE = { duration: 0.9, ease: S_CURVE };
const DIP = { duration: 0.35, ease: S_CURVE };
const ZOOM = { type: "spring", visualDuration: 0.7, bounce: 0.18, restDelta: 0.002 } as const;
const DIPPED = BASE * 0.86;
const START = { lift: 10, opacity: 0, blur: 8, spin: 45, scale: BASE, x: 10, y: 10, fill: 1 };
const COVER = "fixed inset-0 z-[100] size-full pointer-events-none animate-[preloader-safety_0s_5s_forwards] [html[data-intro=seen]_&]:hidden";
const SEEN_KEY = "offset-intro";
const SEEN_CHECK = `try{sessionStorage.getItem("${SEEN_KEY}")?document.documentElement.dataset.intro="seen":sessionStorage.setItem("${SEEN_KEY}","1")}catch{}`;

const place = ({ lift, scale, spin, x, y }: typeof START) => `translate(50%, ${50 + lift}%) scale(${scale}) rotate(${spin}deg) translate(${-x}px, ${-y}px)`;
const between = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

export function Preloader() {
  const [done, setDone] = useState(false);
  const root = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") return;
    const svg = root.current!;
    const logos = svg.querySelectorAll<SVGGElement>("[data-logo]");
    const mark = svg.querySelector<SVGGElement>("[data-mark]")!;
    const fill = svg.querySelector<SVGPathElement>("[data-fill]")!;
    const state = { ...START };
    const draw = () => {
      logos.forEach((logo) => (logo.style.transform = place(state)));
      mark.style.opacity = String(state.opacity);
      mark.style.filter = `blur(${state.blur}px)`;
      fill.style.opacity = String(state.fill);
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const fade = animate(svg, { opacity: 0 }, { duration: 0.2, delay: 0.15 });
      fade.then(() => setDone(true));
      return () => fade.stop();
    }

    const steps = [
      () =>
        animate(0, 1, {
          ...RISE,
          onUpdate: (t) => {
            Object.assign(state, {
              lift: between(START.lift, 0, t),
              opacity: t,
              blur: between(START.blur, 0, t),
              spin: between(START.spin, 0, t),
            });
            draw();
          },
        }),
      () =>
        animate(BASE, DIPPED, {
          ...DIP,
          onUpdate: (scale) => {
            state.scale = scale;
            draw();
          },
        }),
      () =>
        animate(0, 1, {
          ...ZOOM,
          onUpdate: (t) => {
            const drift = clamp01(t * 3);
            Object.assign(state, {
              scale: DIPPED * (FINAL / DIPPED) ** t,
              spin: 14 * t,
              x: between(10, HOLE[0], drift),
              y: between(10, HOLE[1], drift),
              fill: 1 - clamp01((t - 0.2) / 0.3),
            });
            draw();
            if (t >= 1) setDone(true);
          },
        }),
    ];

    let current: ReturnType<typeof animate> | undefined;
    let cancelled = false;
    (async () => {
      for (const step of steps) {
        if (cancelled) return;
        current = step();
        await current;
      }
      if (!cancelled) setDone(true);
    })();
    return () => {
      cancelled = true;
      current?.stop();
    };
  }, []);

  // Once the page has revealed itself, later visits in this session skip the held-back delay.
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => (document.documentElement.dataset.intro = "seen"), 2500);
    return () => clearTimeout(timer);
  }, [done]);

  if (done) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SEEN_CHECK }} />
      <svg ref={root} aria-hidden className={COVER}>
        <defs>
          <mask id="preloader-hole" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
            <rect x="-50%" y="-50%" width="200%" height="200%" fill="white" />
            <g data-logo className="[transform-box:view-box]" style={{ transform: place(START) }}>
              <path d={OUTLINE} fill="black" />
            </g>
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="var(--background)" mask="url(#preloader-hole)" />
        <g data-logo className="[transform-box:view-box]" style={{ transform: place(START) }}>
          <path data-fill d={OUTLINE} fill="var(--background)" />
          <g data-mark style={{ opacity: START.opacity, filter: `blur(${START.blur}px)` }}>
            {BRAND.mark.map((d) => (
              <path key={d} d={d} fill="var(--ink)" />
            ))}
          </g>
        </g>
      </svg>
    </>
  );
}
