"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { getSvgPath } from "figma-squircle";

type Props = {
  radius?: string;
  fill: string;
  border?: string;
};

type Shape = { w: number; h: number; bw: number; outer: string; inner: string };

export function SquircleLayer({ radius = "--radius-control", fill, border }: Props) {
  const marker = useRef<HTMLSpanElement>(null);
  const lastKey = useRef("");
  const [shape, setShape] = useState<Shape | null>(null);

  useLayoutEffect(() => {
    const parent = marker.current?.parentElement;
    if (!parent) return;

    if (getComputedStyle(parent).position === "static") parent.style.position = "relative";

    const compute = () => {
      const cs = getComputedStyle(parent);
      const w = parent.offsetWidth;
      const h = parent.offsetHeight;
      if (!w || !h) return;

      const r = parseFloat(cs.getPropertyValue(radius)) || 0;
      const bw = parseFloat(cs.borderTopWidth) || 0;

      parent.dataset.squircle = "layer";
      const key = `${w}/${h}/${r}/${bw}`;
      if (key === lastKey.current) return;
      lastKey.current = key;

      const path = (width: number, height: number, cornerRadius: number) => getSvgPath({ width, height, cornerRadius, cornerSmoothing: 1, preserveSmoothing: true });

      setShape({ w, h, bw, outer: path(w, h, r), inner: bw > 0 ? path(w - 2 * bw, h - 2 * bw, Math.max(r - bw, 0)) : "" });
    };

    const observer = new ResizeObserver(compute);
    observer.observe(parent);

    return () => {
      observer.disconnect();
      delete parent.dataset.squircle;
    };
  }, [radius]);

  const marked = <span ref={marker} hidden />;
  if (!shape) return marked;

  const { w, h, bw, outer, inner } = shape;
  const bordered = Boolean(border) && bw > 0;
  const paint = (color: string) => ({ fill: color, transition: "fill 150ms" });

  return (
    <>
      {marked}
      <svg aria-hidden width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: -bw, top: -bw, zIndex: -1, pointerEvents: "none", overflow: "visible" }}>
        {bordered && <path d={outer} style={paint(border!)} />}
        <path d={bordered ? inner : outer} transform={bordered ? `translate(${bw} ${bw})` : undefined} style={paint(fill)} />
      </svg>
    </>
  );
}
