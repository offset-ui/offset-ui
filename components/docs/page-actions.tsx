"use client";

import { useState } from "react";
import { aiPath, componentUrl } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useFlash } from "./use-flash";

const ICONS = {
  sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z",
  link: "M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71",
  check: "M5 13l4 4L19 7",
  x: "M4 4l11.7 16H20L8.3 4H4zm0 16l6.6-6.9M20 4l-6.5 6.8",
};

export const ICON_BUTTON = "grid size-10 place-items-center rounded-full bg-white text-ink transition-transform focus-ring hover:scale-105 active:scale-95 motion-reduce:transition-none";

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
    <button type="button" onClick={copy} className={cn("inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-opacity focus-ring-offset hover:opacity-85", className)}>
      {icon(copied ? "check" : "sparkle")}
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
      {icon(copied ? "check" : "link")}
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
