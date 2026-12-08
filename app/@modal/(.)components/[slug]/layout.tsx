import type { ReactNode } from "react";
import { Modal } from "@/components/docs/modal";

export default function ComponentModalLayout({ children }: { children: ReactNode }) {
  return <Modal>{children}</Modal>;
}
