"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { componentPath, thumbnailPath } from "@/lib/routes";
import { useExpand } from "./card-transition";
import { LiveThumbnail } from "./live-thumbnail";
import { Panel } from "./panel";

type WallCardProps = { slug: string; name: string; priority?: boolean };

export function WallCard({ slug, name, priority }: WallCardProps) {
  const [live, setLive] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const expand = useExpand(componentPath(slug));

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { rootMargin: "300px 0px" });
    view.observe(card.current!);
    return () => view.disconnect();
  }, []);

  return (
    <Panel ref={card} className="group size-full [--fill:var(--stage)]">
      <Image aria-hidden src={thumbnailPath(slug)} alt="" fill unoptimized priority={priority} className="object-cover" />
      {live && <LiveThumbnail slug={slug} title={`${name} demo`} />}
      <Link href={componentPath(slug)} scroll={false} onClick={expand} className="absolute inset-0 z-10 flex items-end rounded-(--radius-card) p-3 focus-ring focus-visible:ring-inset">
        <span className="flex max-w-full items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium backdrop-blur transition-opacity [@media(hover:hover)]:opacity-60 [@media(hover:hover)]:group-hover:opacity-100">
          <span className="truncate">{name}</span>
          <span aria-hidden>↗</span>
        </span>
      </Link>
    </Panel>
  );
}
