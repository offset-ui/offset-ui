"use client";

import { createContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { collapse, expand } from "./card-transition";
import { PAGE } from "./viewer-frame";

export const CloseModal = createContext<(() => void) | null>(null);

const SCREEN = "m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-background p-0 text-ink backdrop:bg-transparent";

export function Modal({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    expand(path, () => dialog.current?.showModal());
  }, [path]);

  const close = () => {
    const element = dialog.current!;
    if (!element.open) return;
    collapse(path, () => element.close(), () => router.back());
  };

  return (
    <CloseModal value={close}>
      <dialog
        ref={dialog}
        aria-label="Component"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        className={SCREEN}
      >
        <div className={PAGE}>{children}</div>
      </dialog>
    </CloseModal>
  );
}
