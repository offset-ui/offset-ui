import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { getStarCount } from "@/lib/github";
import { LATEST, NAV, NAV_GROUPS } from "@/lib/registry";
import { componentPath, homePath, PAGE_LINKS } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { MotionPill } from "./motion-pill";
import { NewBadge } from "./new-badge";
import { Search } from "./search";

const formatCount = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format;

export async function SiteHeader() {
  const stars = await getStarCount();
  return (
    <>
      <Link href={componentPath(LATEST.slug)} className="flex h-(--strip-h) items-center justify-center gap-2 bg-foreground px-4 text-xs text-background focus-ring">
        <NewBadge className="rounded-full bg-brand px-2 text-white" />
        <span className="truncate font-medium">{LATEST.name}</span>
        <span aria-hidden>→</span>
      </Link>
      <header className="sticky top-0 z-30 flex h-(--topbar-h) items-center gap-3 bg-background/85 px-5 backdrop-blur lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-4 lg:gap-8">
          <Link href={homePath} aria-label={SITE.name} className="flex shrink-0 items-center gap-2 rounded-md focus-ring">
            <Image src="/brand/logo-mark.svg" alt="" width={20} height={20} priority />
            <span aria-hidden className="wordmark hidden sm:inline">{SITE.wordmark}</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center lg:flex">
            {PAGE_LINKS.map(([name, href]) => (
              <Squircle key={name} asChild cornerRadius={8}>
                <Link href={href} className="px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground focus-ring">
                  {name}
                </Link>
              </Squircle>
            ))}
          </nav>
        </div>
        <Search items={NAV} className="flex h-9 min-w-0 flex-1 items-center gap-2 soft-fill px-3 text-sm text-muted focus-ring transition-colors lg:h-8 lg:w-72 lg:flex-none">
          <Image aria-hidden src="/icons/search.svg" alt="" width={16} height={16} className="shrink-0" />
          <span className="flex-1 truncate text-left">Search components…</span>
          <kbd className="hidden rounded bg-foreground/5 px-1.5 md:inline font-sans text-[11px] leading-[16.5px] text-foreground">Ctrl K</kbd>
        </Search>
        <div className="flex items-center justify-end gap-3">
          <Squircle asChild cornerRadius={8}>
            <a
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
              aria-label={stars ? `GitHub, ${stars} stars` : "GitHub"}
              className="soft-fill hidden items-center gap-2 px-3 py-1.5 text-sm text-muted transition-colors focus-ring sm:flex"
            >
              <Image aria-hidden src="/icons/github.svg" alt="" width={18} height={18} className="shrink-0" />
              <span aria-hidden className="flex h-[15px] w-0.5 shrink-0 items-center justify-center">
                <Image src="/icons/divider.svg" alt="" width={15} height={1} className="max-w-none rotate-90" />
              </span>
              <span className="flex items-center gap-[5px]">
                <span aria-hidden className="relative size-4 shrink-0">
                  <Image src="/icons/star.svg" alt="" width={13} height={12} className="absolute inset-[8.39%_10.23%_15.6%_10.23%] block size-auto max-w-none" />
                </span>
                {stars ? <span>{formatCount(stars)}</span> : null}
              </span>
            </a>
          </Squircle>
          <MotionPill className="hidden xl:flex" />
          <MobileMenu groups={NAV_GROUPS} />
        </div>
      </header>
    </>
  );
}
