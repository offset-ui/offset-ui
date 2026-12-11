import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { componentPath } from "@/lib/routes";
import { useExpand } from "./card-transition";
import { LiveThumbnail } from "./live-thumbnail";

const REVEAL = "transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 motion-reduce:translate-y-0";
const PILL = "rounded-full bg-background text-ink";

export function HomeCard({ slug, name }: { slug: string; name: string }) {
  const expand = useExpand(componentPath(slug));
  return (
    <Squircle asChild cornerRadius={24}>
      <div className="group relative size-full bg-wash">
        <LiveThumbnail slug={slug} title={`${name} demo`} size="calm" />
        <Link href={componentPath(slug)} scroll={false} onClick={expand} className="absolute inset-0 flex flex-col justify-end rounded-[24px] p-3 focus-ring focus-visible:ring-inset">
          <span className="flex items-center justify-between gap-2">
            <span className={`${PILL} ${REVEAL} truncate px-4 py-2 text-sm tracking-[-0.1px]`}>{name}</span>
            <span aria-hidden className={`${PILL} ${REVEAL} grid size-10 shrink-0 place-items-center delay-75`}>
              <Image src="/icons/filters.svg" alt="" width={20} height={20} />
            </span>
          </span>
        </Link>
      </div>
    </Squircle>
  );
}
