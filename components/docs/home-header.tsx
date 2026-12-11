import Image from "next/image";
import Link from "next/link";
import { NAV } from "@/lib/registry";
import { homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { Search } from "./search";

const CONTROL = "flex h-10 items-center gap-2 rounded-full bg-tint px-5 text-sm font-medium tracking-normal text-ink focus-ring";
const BLUR_LAYERS = [[2, 100], [4, 85], [8, 70], [16, 55]];
const SHIMMER = "bg-[linear-gradient(90deg,#d8e4ff_0%,#9aaeff_20%,#7488ff_40%,#b8c8ff_60%,#8a9cff_80%,#d8e4ff_100%)] bg-[length:200%_100%] motion-safe:animate-[shimmer_3.2s_linear_infinite]";

export function HomeHeader() {
  return (
    <>
      <a href={SITE.github} target="_blank" rel="noreferrer" className="flex h-9 items-center justify-center gap-3 overflow-hidden whitespace-nowrap bg-[#0b0b0c] px-4 text-xs tracking-[-0.1px] text-white focus-ring">
        <span className={`${SHIMMER} bg-clip-text font-[family-name:var(--font-inter)] text-[13px] font-medium shrink-0 tracking-normal text-transparent`}>NOW LIVE</span>
        <span className="truncate">
          Offset UI is now open source. Star us on <span className="underline decoration-from-font [text-underline-position:from-font]">GitHub</span>
        </span>
        <Image aria-hidden src="/icons/arrow-right.svg" alt="" width={16} height={16} className="shrink-0" />
      </a>
      <header className="sticky top-0 z-30 grid h-18 grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 text-sm tracking-[-0.1px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[150%] bg-linear-to-b from-background/80 to-transparent">
          {BLUR_LAYERS.map(([radius, end]) => (
            <div key={radius} className="absolute inset-0" style={{ backdropFilter: `blur(${radius}px)`, maskImage: `linear-gradient(#000 ${end - 30}%, transparent ${end}%)` }} />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link href={homePath} aria-label={SITE.name} className="flex items-center gap-2 rounded-md pr-2.5 focus-ring">
            <Image src="/brand/logo-mark.svg" alt="" width={24} height={24} priority />
            <span aria-hidden className="hidden text-base font-medium tracking-normal sm:inline">{SITE.wordmark}</span>
          </Link>
          <p className="hidden text-ink-muted lg:block">
            Created by{" "}
            <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer" className="rounded-sm text-ink focus-ring">
              @adityaarora
            </a>
          </p>
        </div>
        <Search items={NAV} className={CONTROL} pill>
          <Image aria-hidden src="/icons/search-ink.svg" alt="" width={16} height={16} className="shrink-0" />
          <span className="hidden text-ink-muted sm:block">Search</span>
          <kbd className="hidden px-1.5 pt-1 font-sans text-xs font-normal tracking-[-0.1px] text-hint sm:block">Ctrl K</kbd>
        </Search>
        <a href={SITE.github} target="_blank" rel="noreferrer" className={`${CONTROL} justify-self-end`}>
          <Image aria-hidden src="/icons/github.svg" alt="" width={18} height={18} />
          GitHub
        </a>
      </header>
    </>
  );
}
