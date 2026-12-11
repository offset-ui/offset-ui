import type { ReactNode } from "react";

export default function ContentLayout({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-[570px] flex-1 px-5 pt-[70px] pb-24">{children}</main>;
}
