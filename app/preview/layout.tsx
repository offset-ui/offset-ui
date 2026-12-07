"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Tuned } from "./tuned";

export default function PreviewLayout({ children }: { children: ReactNode }) {
  const [{ props, round }, setTune] = useState({ props: {}, round: 0 });

  useEffect(() => {
    const apply = (event: Event) => setTune((event as CustomEvent).detail);
    addEventListener("tune", apply);
    document.documentElement.dataset.ready = "";
    return () => removeEventListener("tune", apply);
  }, []);

  return (
    <Tuned value={props}>
      <Fragment key={round}>{children}</Fragment>
    </Tuned>
  );
}
