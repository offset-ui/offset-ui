"use client";

import { useState } from "react";
import Image from "next/image";
import { aiPath, componentUrl } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useFlash } from "./use-flash";

const ICONS = {
  check: "M5 13l4 4L19 7",
  x: "M4 4l11.7 16H20L8.3 4H4zm0 16l6.6-6.9M20 4l-6.5 6.8",
};

export const ICON_BUTTON = "grid size-9 place-items-center rounded-full bg-white lg:size-10 text-ink transition-transform focus-ring hover:scale-105 active:scale-95 motion-reduce:transition-none";

const icon = (name: keyof typeof ICONS) => (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONS[name]} />
  </svg>
);

export function CopyForAi({ slug, className }: { slug: string; className?: string }) {
  const [copied, flash] = useFlash();
  const [failed, setFailed] = useState(false);

  async function copy() {
    try {
      const load = fetch(aiPath(slug)).then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return new Blob([await res.text()], { type: "text/plain" });
      });
      // Safari only allows the clipboard write inside the click, so the clipboard gets a promise.
      if (typeof ClipboardItem !== "undefined") await navigator.clipboard.write([new ClipboardItem({ "text/plain": load })]);
      else await navigator.clipboard.writeText(await (await load).text());
      setFailed(false);
      flash();
    } catch {
      setFailed(true);
    }
  }

  return (
    <button type="button" onClick={copy} className={cn("inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-opacity focus-ring-offset hover:opacity-85", className)}>
      {copied ? icon("check") : <Image aria-hidden src="/icons/ai-beautify.svg" alt="" width={24} height={24} />}
      <span role="status">{failed ? "Couldn't copy, try again" : copied ? "Copied for AI" : "Copy for AI"}</span>
    </button>
  );
}

export function ShareLink({ slug }: { slug: string }) {
  const [copied, flash] = useFlash();
  const url = componentUrl(slug);

  const copy = () => navigator.clipboard.writeText(url).then(flash, () => window.prompt("Copy this link", url));

  return (
    <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy link"} title={copied ? "Link copied" : "Copy link"} className={ICON_BUTTON}>
      {copied ? icon("check") : <Image src="/icons/link.svg" alt="" width={16} height={16} />}
    </button>
  );
}

export function PostOnX({ slug, name }: { slug: string; name: string }) {
  const post = new URLSearchParams({ text: `${name}, from ${SITE.name}`, url: componentUrl(slug) });
  return (
    <a href={`https://x.com/intent/tweet?${post}`} target="_blank" rel="noreferrer" aria-label="Post on X" title="Post on X" className={ICON_BUTTON}>
      {icon("x")}
    </a>
  );
}
