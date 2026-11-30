"use client";

import { useEffect, type ReactNode } from "react";

export default function PreviewLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.ready = "";
  }, []);
  return children;
}
