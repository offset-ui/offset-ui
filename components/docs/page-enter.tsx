import type { ReactNode } from "react";

export default function PageEnter({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col motion-safe:animate-[page-enter_0.45s_var(--ease-spring)_backwards]">{children}</div>;
}
