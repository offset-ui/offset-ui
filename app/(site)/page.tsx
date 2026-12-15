import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { Crowd } from "@/components/docs/crowd";
import { HeroSilk } from "@/components/docs/hero-silk";
import { HomeFaq } from "@/components/docs/home-faq";
import { HomeWall } from "@/components/docs/home-wall";
import { after, Words } from "@/components/docs/reveal";
import { NAV } from "@/lib/registry";
import { componentsPath } from "@/lib/routes";
import { SITE } from "@/lib/site";

const AGENTS = ["Claude", "Cursor", "Codex", "Antigravity"];
const HOME_COUNT = 8;

export default function Home() {
  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-87px)] flex-col items-center overflow-hidden px-5 pt-[clamp(64px,14svh,128px)] text-center sm:px-6">
        <HeroSilk />
        <h1 className="display-title max-w-[560px]">
          <Words text="Make interfaces people want to" from={0.05} />{" "}
          <em className="font-serif font-normal tracking-[-0.01em]">
            <Words text="touch twice." from={0.05 + 5 * 0.045} />
          </em>
        </h1>
        <p style={after(0.4)} className="reveal mt-6 max-w-[560px] text-pretty text-base leading-[1.4] text-ink-muted">
          Original components &amp; interactions crafted by a <span className="text-ink">designer</span>, each with the prompt and the code to rebuild it in your <span className="text-ink">AI agent</span> of choice.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Squircle asChild cornerRadius={12}>
            <Link href={componentsPath} className="button-primary">
              Browse components
            </Link>
          </Squircle>
          <Squircle asChild cornerRadius={12}>
            <a href={SITE.github} target="_blank" rel="noreferrer" className="button bg-tint text-ink transition-[scale]!">
              <Image aria-hidden src="/icons/github.svg" alt="" width={16} height={16} />
              Star on GitHub
            </a>
          </Squircle>
        </div>
        <div style={after(0.6)} className="reveal mt-6 mb-20 flex items-center gap-3 text-sm text-ink-muted">
          Copy for AI works with
          <span className="flex gap-1.5">
            {AGENTS.map((agent) => (
              <Image key={agent} src={`/agents/${agent.toLowerCase()}.svg`} alt={agent} width={24} height={24} />
            ))}
          </span>
        </div>
        <Crowd className="mt-auto -mx-5 h-40 w-screen shrink-0 sm:-mx-6 sm:h-52 md:h-[28svh]" />
      </section>

      <section aria-label="Components" className="mx-auto flex w-full max-w-[1720px] flex-col items-center gap-8 px-5 pt-16 pb-16 sm:px-9 sm:pt-24">
        <HomeWall items={NAV.slice(0, HOME_COUNT)} />
        <Link href={componentsPath} className="flex h-10 items-center rounded-full border border-edge px-5 text-sm font-medium tracking-[-0.1px] text-ink transition-colors hover:bg-tint focus-ring-offset">
          View all
        </Link>
      </section>

      <div className="px-5 pb-20">
        <HomeFaq />
      </div>
    </>
  );
}
