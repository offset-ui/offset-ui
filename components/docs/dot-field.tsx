"use client";

import { useEffect, useRef } from "react";

export function DotField() {
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = field.current!;
    const host = el.parentElement!;
    const aim = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - box.left}px`);
      el.style.setProperty("--y", `${e.clientY - box.top}px`);
    };
    const release = () => el.style.removeProperty("--x");
    host.addEventListener("pointermove", aim);
    host.addEventListener("pointerleave", release);
    return () => {
      host.removeEventListener("pointermove", aim);
      host.removeEventListener("pointerleave", release);
    };
  }, []);

  return <div ref={field} aria-hidden className="dot-field pointer-events-none absolute inset-0 -z-10" />;
}
