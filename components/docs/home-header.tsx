import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { NAV } from "@/lib/registry";
import { docsPath, homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { after } from "./reveal";
import { Search } from "./search";

const LIVE = "bg-[linear-gradient(90deg,#c2ff93_0%,#ffffff_25%,#c8ffaa_50%,#ffffff_75%,#c2ff93_100%)] bg-[length:200%_100%] motion-safe:animate-[shimmer_3.2s_linear_infinite]";
const LINK = "flex h-[33px] items-center gap-2 rounded-[5px] px-2.5 focus-ring";
const FADE = "transition-opacity hover:opacity-60";
const PILL = "flex h-8 items-center gap-2 bg-tint px-2.5 text-sm transition-colors hover:bg-tint-hover focus-ring";

async function starCount() {
  const response = await fetch(`https://api.github.com/repos/${SITE.repo}`, { next: { revalidate: 3600 } }).catch(() => null);
  return response?.ok ? ((await response.json()) as { stargazers_count: number }).stargazers_count : null;
}

export async function HomeHeader() {
  const stars = await starCount();

  return (
    <>
      <aside aria-label="Announcement" style={after(0)} className="reveal">
        <a href={SITE.github} target="_blank" rel="noreferrer" className="flex h-9 items-center justify-center gap-2 bg-[#0b0b0c] px-3 text-xs tracking-[-0.1px] whitespace-nowrap text-white focus-ring max-[380px]:text-[11px] sm:gap-3 sm:px-4">
          <span className={`${LIVE} shrink-0 bg-clip-text font-[family-name:var(--font-inter)] text-[13px] font-medium tracking-normal text-transparent`}>NOW LIVE</span>
          <span>
            {SITE.name} is now open source. Star on <span className="underline">GitHub</span>
          </span>
          <Image aria-hidden src="/icons/arrow-right-white.svg" alt="" width={16} height={16} />
        </a>
      </aside>
      <header className="sticky top-0 z-30 flex items-center h-[51px] justify-between gap-2 bg-background/85 px-4 text-sm tracking-[-0.1px] text-ink backdrop-blur-xl backdrop-saturate-150">
        <nav aria-label="Site" style={after(0.05)} className="reveal flex min-w-0 items-center">
          <Link href={homePath} aria-label={SITE.name} className={`${LINK} text-base font-medium tracking-[-0.02em]`}>
            <Image src="/brand/logo-mark.svg" alt="" width={20} height={20} priority className="size-5" />
            <span aria-hidden>{SITE.wordmark}</span>
          </Link>
          <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer" className={`${LINK} ${FADE} gap-1 text-base max-md:hidden`}>
            <span className="text-ink-muted">Created by</span> {SITE.handle}
          </a>
          <span aria-hidden className="px-2.5 text-base text-ink-muted max-sm:hidden">
            /
          </span>
          <Link href={docsPath} className={`${LINK} ${FADE} text-base max-sm:hidden`}>
            Docs
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Search items={NAV} radius={8} className="flex h-8 w-28 items-center sm:w-[167px] gap-2 bg-tint pr-1.5 pl-2.5 text-sm font-medium tracking-[-0.1px] text-ink-muted transition-colors hover:bg-tint-hover hover:text-ink focus-ring">
            <Image aria-hidden src="/icons/search-ink.svg" alt="" width={18} height={18} className="shrink-0 opacity-60" />
            <span className="flex-1 text-left">Search</span>
            <kbd aria-hidden className="grid w-4 max-sm:hidden place-items-center rounded-[4px] bg-ink/5 font-sans">
              /
            </kbd>
          </Search>
          <Squircle asChild cornerRadius={8}>
            <a href={SITE.github} target="_blank" rel="noreferrer" aria-label={stars === null ? "Star on GitHub" : `Star on GitHub, ${stars} stars`} className={`${PILL} tabular-nums max-sm:bg-transparent max-sm:px-1.5 max-sm:text-ink-muted max-sm:hover:bg-transparent max-sm:hover:text-ink`}>
              <Image aria-hidden src="/icons/github.svg" alt="" width={18} height={18} />
              {stars !== null && <span aria-hidden>{stars.toLocaleString("en-US")}</span>}
            </a>
          </Squircle>
        </div>
      </header>
    </>
  );
}
