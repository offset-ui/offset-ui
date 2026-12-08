"use client";

import Image from "next/image";
import { useFlash } from "./use-flash";

export function CopyButton({ label }: { label: string }) {
  const [copied, flash] = useFlash(1600);

  function copy(e: React.MouseEvent<HTMLButtonElement>) {
    const text = e.currentTarget.parentElement!.querySelector("pre")!.textContent!;
    navigator.clipboard.writeText(text).then(flash, () => window.prompt("Copy this code", text));
  }

  return (
    <button type="button" onClick={copy} aria-label={copied ? "Copied" : label} className="absolute right-3 top-3 flex h-6 min-w-6 items-center justify-center rounded-md text-xs font-medium text-ink-muted transition-colors focus-ring hover:bg-ink/5">
      {copied ? <span className="px-1.5">Copied</span> : <Image aria-hidden src="/icons/copy.svg" alt="" width={16} height={16} />}
    </button>
  );
}
