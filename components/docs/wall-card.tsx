"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { componentPath, thumbnailPath } from "@/lib/routes";
import { LiveThumbnail } from "./live-thumbnail";
import { Panel } from "./panel";

type WallCardProps = { slug: string; name: string; priority?: boolean };

export function WallCard({ slug, name, priority }: WallCardProps) {
  const [live, setLive] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { rootMargin: "300px 0px" });
    view.observe(card.current!);
    return () => view.disconnect();
  }, []);

  return (
    <Panel ref={card} className="group size-full [--fill:var(--stage)]">
      <Image aria-hidden src={thumbnailPath(slug)} alt="" fill unoptimized priority={priority} className="object-cover" />
      {live && <LiveThumbnail slug={slug} title={`${name} demo`} />}
      <Link
        href={componentPath(slug)}
        className="absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium backdrop-blur transition-opacity focus-ring focus-visible:opacity-100 [@media(hover:hover)]:opacity-60 [@media(hover:hover)]:group-hover:opacity-100"
      >
        <span className="truncate">{name}</span>
        <span aria-hidden>↗</span>
      </Link>
    </Panel>
  );
}
