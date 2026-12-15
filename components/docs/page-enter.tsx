"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// Component pages open at once, and the home page reveals its own elements; only the other pages ease in as a whole. Decided once on mount, because a component that opens
// over the home page changes the path without leaving the page, and the home page must not replay its fade on close.
export default function PageEnter({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [instant] = useState(() => pathname === "/" || pathname.startsWith("/components/"));
  return <div className={`flex flex-1 flex-col ${instant ? "" : "motion-safe:animate-[page-enter_0.45s_var(--ease-spring)_backwards]"}`}>{children}</div>;
}
