import Image from "next/image";
import Link from "next/link";
import { NAV } from "@/lib/registry";
import { homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { Search } from "./search";

const CONTROL = "continuous flex items-center gap-2 bg-wash text-ink [--r:var(--radius-control)] focus-ring";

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
      <header className="sticky top-0 z-30 grid h-13 grid-cols-[1fr_auto_1fr] items-center gap-3 bg-background px-6 text-sm tracking-[-0.1px]">
        <div className="flex items-center gap-8">
          <Link href={homePath} aria-label={SITE.name} className="flex items-center gap-1 rounded-md focus-ring">
            <Image src="/brand/logo-mark.svg" alt="" width={20} height={20} priority />
            <span aria-hidden className="hidden sm:inline">{SITE.wordmark}</span>
          </Link>
          <p className="hidden px-3 py-1.5 text-ink-muted lg:block">
            Created by{" "}
            <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer" className="rounded-sm text-ink focus-ring">
              @adityaarora
            </a>
          </p>
        </div>
        <Search items={NAV} className={`${CONTROL} h-9 px-3`}>
          <Image aria-hidden src="/icons/search-ink.svg" alt="" width={16} height={16} className="shrink-0" />
          <span className="hidden w-20 text-left sm:block">Search</span>
          <kbd className="hidden px-1.5 font-sans text-xs text-ink-muted sm:block">Ctrl K</kbd>
        </Search>
        <a href={SITE.github} target="_blank" rel="noreferrer" className={`${CONTROL} justify-self-end px-4 py-2 text-xs font-medium`}>
          <Image aria-hidden src="/icons/github.svg" alt="" width={18} height={18} />
          GitHub
        </a>
      </header>
    </>
  );
}
