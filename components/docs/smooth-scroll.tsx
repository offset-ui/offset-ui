"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// A light touch: the wheel eases into place instead of stepping. Touch scrolling stays native.
const LERP = 0.16;

export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Dialogs (the component viewer, search) scroll on their own, so Lenis stays out of them.
    const lenis = new Lenis({ lerp: LERP, autoRaf: true, prevent: (node) => !!node.closest("dialog") });
    return () => lenis.destroy();
  }, []);

  return null;
}
