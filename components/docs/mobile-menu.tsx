"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Squircle } from "@squircle-js/react";
import type { NavGroup } from "@/lib/registry";
import { MenuNav } from "./menu-nav";

const CLOSE_ICON = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICON_BUTTON = "flex size-9 shrink-0 items-center justify-center focus-ring transition-colors hover:bg-foreground/[.04]";

export function MobileMenu({ groups }: { groups: NavGroup[] }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Squircle asChild cornerRadius={8}>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => {
            setOpen(true);
            drawer.current?.showModal();
          }}
          className={`${ICON_BUTTON} lg:hidden`}
        >
          <Image aria-hidden src="/icons/menu.svg" alt="" width={16} height={16} />
        </button>
      </Squircle>
      <dialog
        ref={drawer}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={(e) => (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) && e.currentTarget.close()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,85vw)] overflow-y-auto bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/30 backdrop:backdrop-blur-sm open:animate-[drawer-in_.25s_ease-out] motion-reduce:animate-none lg:hidden"
      >
        <div className="flex min-h-full flex-col">
          <Squircle asChild cornerRadius={8}>
            <button type="button" aria-label="Close menu" onClick={() => drawer.current?.close()} className={`${ICON_BUTTON} mr-3 mt-3 self-end text-muted`}>
              <svg aria-hidden {...CLOSE_ICON}>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </Squircle>
          {open && <MenuNav groups={groups} />}
        </div>
      </dialog>
    </>
  );
}
