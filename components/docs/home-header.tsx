import Image from "next/image";
import Link from "next/link";
import { NAV } from "@/lib/registry";
import { docsPath, homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { Search } from "./search";

const SHIMMER = "bg-[linear-gradient(90deg,#c2ff93_0%,#ffffff_25%,#c8ffaa_50%,#ffffff_75%,#c2ff93_100%)] bg-[length:200%_100%] motion-safe:animate-[shimmer_3.2s_linear_infinite]";
const ITEM = "flex h-10 items-center gap-2 rounded-[5px] px-2.5 transition-colors hover:bg-ink/5 focus-ring";

async function starCount() {
  const response = await fetch(`https://api.github.com/repos/${SITE.repo}`, { next: { revalidate: 3600 } }).catch(() => null);
  return response?.ok ? ((await response.json()) as { stargazers_count: number }).stargazers_count : null;
}

export async function HomeHeader() {
  const stars = await starCount();

  return (
    <>
      <a href={SITE.github} target="_blank" rel="noreferrer" className="flex h-9 items-center justify-center gap-3 bg-[#0b0b0c] px-4 text-xs tracking-[-0.1px] text-white focus-ring">
        <span className={`${SHIMMER} shrink-0 bg-clip-text font-[family-name:var(--font-inter)] text-[13px] font-medium tracking-normal text-transparent`}>NOW LIVE</span>
        <span>
          {SITE.name} is <span className="max-sm:hidden">now </span>open source<span className="max-sm:hidden">. Star on <span className="underline">GitHub</span></span>
        </span>
        <Image aria-hidden src="/icons/arrow-right-white.svg" alt="" width={16} height={16} />
      </a>
      <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-2 bg-background/85 px-4 text-sm tracking-[-0.1px] text-ink sm:px-6 backdrop-blur-xl backdrop-saturate-150">
        <nav aria-label="Site" className="flex min-w-0 items-center">
          <Link href={homePath} aria-label={SITE.name} className={`${ITEM} text-base font-medium tracking-normal`}>
            <Image src="/brand/logo-mark.svg" alt="" width={24} height={24} priority className="size-6" />
            <span aria-hidden>{SITE.wordmark}</span>
          </Link>
          <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer" className={`${ITEM} gap-1 max-md:hidden`}>
            <span className="text-ink-muted">Created by</span> {SITE.handle}
          </a>
          <span aria-hidden className="px-2.5 text-ink-muted max-sm:hidden">
            /
          </span>
          <Link href={docsPath} className={`${ITEM} max-sm:hidden`}>
            Docs
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Search items={NAV} className="button bg-tint text-ink-muted hover:bg-tint-hover hover:text-ink">
            <Image aria-hidden src="/icons/search-ink.svg" alt="" width={16} height={16} className="shrink-0 opacity-60" />
            Search
          </Search>
          <a href={SITE.github} target="_blank" rel="noreferrer" aria-label={stars === null ? "Star on GitHub" : `Star on GitHub, ${stars} stars`} className={`${ITEM} gap-1.5 text-ink-muted tabular-nums hover:text-ink`}>
            <Image aria-hidden src="/icons/github.svg" alt="" width={18} height={18} />
            {stars !== null && <span aria-hidden>{stars.toLocaleString("en-US")}</span>}
          </a>
        </div>
      </header>
    </>
  );
}
