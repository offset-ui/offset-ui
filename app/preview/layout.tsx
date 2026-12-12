"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Tuned } from "@/components/demos/tuned";

export default function PreviewLayout({ children }: { children: ReactNode }) {
  const [props, setProps] = useState({});

  useEffect(() => {
    const apply = (event: Event) => setProps((event as CustomEvent).detail);
    addEventListener("tune", apply);
    return () => removeEventListener("tune", apply);
  }, []);

  return <Tuned value={props}>{children}</Tuned>;
}
