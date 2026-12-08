"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";

export const MORPH = "[view-transition-name:component]";

let source: { card: HTMLElement; href: string } | undefined;
let arrive: (() => void) | undefined;

export const arrived = () => arrive?.();

export function useExpand(href: string) {
  const router = useRouter();
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !document.startViewTransition) return;
    event.preventDefault();
    const link = event.currentTarget;
    const card = link.parentElement!;
    source = { card, href };
    link.style.visibility = "hidden";
    card.style.viewTransitionName = "component";
    document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          arrive = () => {
            card.style.viewTransitionName = link.style.visibility = "";
            resolve();
          };
          router.push(href, { scroll: false });
        }),
    );
  };
}

export function collapse(href: string, hide: () => void, done: () => void) {
  if (!document.startViewTransition) {
    hide();
    return done();
  }
  const card = source?.href === href && source.card.isConnected ? source.card : undefined;
  const root = document.documentElement;
  root.dataset.collapsing = "";
  document
    .startViewTransition(() => {
      hide();
      if (card) card.style.viewTransitionName = "component";
    })
    .finished.then(() => {
      if (card) card.style.viewTransitionName = "";
      delete root.dataset.collapsing;
      done();
    });
}
