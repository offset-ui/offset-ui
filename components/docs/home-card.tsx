"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Squircle } from "@squircle-js/react";
import { componentPath } from "@/lib/routes";
import { remember } from "./card-transition";
import { DemoStage } from "./demo-stage";

const REVEAL = "transition-[opacity,translate] duration-500 ease-spring motion-reduce:translate-y-0! motion-reduce:transition-none [.group:is(:hover,:focus-within,:active)_&]:translate-y-0 [.group:is(:hover,:focus-within,:active)_&]:opacity-100";
const NAME_HIDDEN = "max-md:translate-y-4 max-md:opacity-0 [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0";
const ICON_HIDDEN = "md:[@media(hover:hover)]:translate-y-4 md:[@media(hover:hover)]:opacity-0";
const PILL = "pointer-events-auto rounded-full bg-background text-ink focus-ring";
const CONTROLS = "a, button, input, label, select, textarea, svg, [tabindex], [data-card-chrome]";

export function HomeCard({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const card = useRef<HTMLDivElement>(null);
  const pressed = useRef<EventTarget>(null);
  const href = componentPath(slug);
  const link = { href, scroll: false, onClick: () => remember(card.current!, href) };

  const openFromBackground = ({ target }: MouseEvent) => {
    const element = target as Element;
    const control = element.closest(CONTROLS);
    if (target !== pressed.current || (control && card.current!.contains(control)) || !["auto", "default"].includes(getComputedStyle(element).cursor)) return;
    remember(card.current!, href);
    router.push(href, { scroll: false });
  };

  return (
    <Squircle asChild cornerRadius={12}>
      <div ref={card} onPointerDown={(event) => (pressed.current = event.target)} onClick={openFromBackground} className="group relative size-full bg-wash transition-[scale] duration-500 ease-spring has-[a:active]:scale-[0.985] motion-reduce:transition-none">
        <DemoStage slug={slug} maxScale={0.9} />
        <div data-card-chrome className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <Link {...link} className={`${PILL} ${REVEAL} ${NAME_HIDDEN} truncate px-4 py-2 text-sm tracking-[-0.1px]`}>
            {name}
          </Link>
          <Link {...link} aria-hidden tabIndex={-1} className={`${PILL} ${REVEAL} ${ICON_HIDDEN} grid size-9 shrink-0 place-items-center delay-75 md:size-10`}>
            <Image src="/icons/filters.svg" alt="" width={20} height={20} />
          </Link>
        </div>
      </div>
    </Squircle>
  );
}
