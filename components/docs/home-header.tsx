import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { NAV } from "@/lib/registry";
import { homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { Search } from "./search";

const CONTROL = "flex items-center gap-2 bg-wash text-ink focus-ring";
const BLUR_LAYERS = [[2, 100], [4, 85], [8, 70], [16, 55]];

export function HomeHeader() {
  return (
    <>
      <div className="flex h-9 items-center justify-center gap-2 bg-ink px-4 text-xs tracking-[-0.1px] text-white">
        <span className="rounded-full bg-success-soft px-2 py-0.5 font-medium text-success">Now Live</span>
        <p>
          Offset UI is now open source. Star us on{" "}
          <a href={SITE.github} target="_blank" rel="noreferrer" className="underline decoration-from-font [text-underline-position:from-font] focus-ring">
            GitHub
          </a>
        </p>
      </div>
      <header className="sticky top-0 z-30 grid h-13 grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 text-sm tracking-[-0.1px]">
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
        <Search items={NAV} className={`${CONTROL} h-9 px-3`}>
          <Image aria-hidden src="/icons/search-ink.svg" alt="" width={16} height={16} className="shrink-0" />
          <span className="hidden w-[65px] text-left sm:block">Search</span>
          <kbd className="hidden px-1.5 font-sans text-xs text-ink-muted sm:block">Ctrl K</kbd>
        </Search>
        <Squircle asChild cornerRadius={8}>
          <a href={SITE.github} target="_blank" rel="noreferrer" className={`${CONTROL} justify-self-end px-4 py-2 text-xs font-medium`}>
            <Image aria-hidden src="/icons/github.svg" alt="" width={18} height={18} />
            GitHub
          </a>
        </Squircle>
      </header>
    </>
  );
}
