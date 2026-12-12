import Image from "next/image";
import Link from "next/link";
import { NAV } from "@/lib/registry";
import { homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { Search } from "./search";

const SHIMMER = "bg-[linear-gradient(90deg,#d8e4ff_0%,#9aaeff_20%,#7488ff_40%,#b8c8ff_60%,#8a9cff_80%,#d8e4ff_100%)] bg-[length:200%_100%] motion-safe:animate-[shimmer_3.2s_linear_infinite]";

export function HomeHeader() {
  return (
    <>
      <a href={SITE.github} target="_blank" rel="noreferrer" className="flex h-9 items-center justify-center gap-3 overflow-hidden whitespace-nowrap bg-[#0b0b0c] px-4 text-xs tracking-[-0.1px] text-white focus-ring">
        <span className={`${SHIMMER} bg-clip-text font-[family-name:var(--font-inter)] text-[13px] font-medium shrink-0 tracking-normal text-transparent`}>NOW LIVE</span>
        <span className="truncate">
          Offset UI is <span className="max-sm:hidden">now </span>open source<span className="max-sm:hidden">. Star us on <span className="underline decoration-from-font [text-underline-position:from-font]">GitHub</span></span>
        </span>
        <Image aria-hidden src="/icons/arrow-right.svg" alt="" width={16} height={16} className="shrink-0" />
      </a>
      <header className="sticky top-0 z-30 grid h-18 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 text-sm sm:px-6 tracking-[-0.1px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[135%] bg-linear-to-b from-background to-transparent backdrop-blur-md [mask-image:linear-gradient(#000_60%,transparent)]" />
        <div className="flex items-center gap-3">
          <Link href={homePath} aria-label={SITE.name} className="flex items-center gap-2 rounded-md focus-ring sm:pr-2.5">
            <Image src="/brand/logo-mark.svg" alt="" width={32} height={32} priority className="size-8 sm:size-6" />
            <span aria-hidden className="hidden text-base font-medium tracking-normal sm:inline">{SITE.wordmark}</span>
          </Link>
          <p className="hidden text-ink-muted lg:block">
            Created by{" "}
            <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer" className="rounded-sm text-ink focus-ring">
              @adityaarora
            </a>
          </p>
        </div>
        <Search items={NAV} className="pill max-sm:w-[min(14rem,58vw)]" pill>
          <Image aria-hidden src="/icons/search-ink.svg" alt="" width={16} height={16} className="shrink-0" />
          <span className="text-ink-muted max-sm:text-base max-sm:font-normal">Search</span>
          <kbd className="hidden px-1.5 pt-1 font-sans text-xs font-normal tracking-[-0.1px] text-hint sm:block">Ctrl K</kbd>
        </Search>
        <a href={SITE.github} target="_blank" rel="noreferrer" className="pill justify-self-end max-sm:size-10 max-sm:justify-center max-sm:bg-transparent max-sm:px-0">
          <Image aria-hidden src="/icons/github.svg" alt="" width={24} height={24} className="size-6 sm:size-[18px]" />
          <span className="max-sm:sr-only">GitHub</span>
        </a>
      </header>
    </>
  );
}
