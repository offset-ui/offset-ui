"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { componentPath } from "@/lib/routes";
import { LiveThumbnail } from "./live-thumbnail";

const REVEAL = "transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 motion-reduce:translate-y-0";
const PILL = "pointer-events-auto rounded-full bg-background text-ink focus-ring";

export function HomeCard({ slug, name }: { slug: string; name: string }) {
  const [live, setLive] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { rootMargin: "300px 0px" });
    view.observe(card.current!);
    return () => view.disconnect();
  }, []);

  return (
    <div ref={card} className="continuous group relative size-full bg-wash">
      {live && <LiveThumbnail slug={slug} title={`${name} demo`} />}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
        <Link href={componentPath(slug)} className={`${PILL} ${REVEAL} truncate px-4 py-3 text-xs font-medium leading-4 tracking-[-0.1px]`}>
          {name}
        </Link>
        <Link href={componentPath(slug)} aria-hidden tabIndex={-1} className={`${PILL} ${REVEAL} grid size-10 shrink-0 place-items-center delay-75`}>
          <Image src="/icons/filters.svg" alt="" width={20} height={20} />
        </Link>
      </div>
    </div>
  );
}
