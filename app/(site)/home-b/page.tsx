import type { Metadata } from "next";
import { Button } from "@/components/docs/button";
import { ComponentWall } from "@/components/docs/component-wall";
import { CopyPanel } from "@/components/docs/copy-panel";
import { Crowd } from "@/components/docs/crowd";
import { DotField } from "@/components/docs/dot-field";
import { FeatureTiles } from "@/components/docs/feature-tiles";
import { HeroFontPreload } from "@/components/docs/hero-fonts";
import { componentsPath } from "@/lib/routes";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { robots: { index: false } };

const AGENTS = ["Claude", "Cursor", "Codex", "Copilot"];

export default function HomeB() {
  return (
    <>
      <HeroFontPreload />
      <section className="relative isolate flex min-h-[calc(100svh-var(--topbar-h)-var(--strip-h))] flex-col justify-center px-4 py-16 text-center">
        <DotField />
        <div className="mx-auto flex max-w-[560px] flex-col items-center gap-10 motion-safe:animate-[rise_.7s_ease-out_both]">
          <h1 className="font-display text-[40px] font-normal leading-[1.086] tracking-(--display-tracking) text-foreground sm:text-5xl md:text-[64px] lg:text-[72px]">
            <span className="block whitespace-nowrap">Make Interfaces people</span>
            <span className="block whitespace-nowrap">
              {"want to  "}
              <em className="shine-text font-[790] italic tracking-(--display-tracking-italic)">touch twice</em>
            </span>
          </h1>
          <p className="text-base leading-normal text-muted">
            Original components crafted by a <span className="text-brand">designer</span>, each with <span className="text-foreground">the prompt and the code</span> to rebuild it in your AI agent of choice.{" "}
            <span className="text-foreground">MIT licensed</span>, free for personal and commercial use.
          </p>
          <ul aria-label="Works with" className="flex flex-wrap items-center justify-center gap-2">
            {AGENTS.map((agent) => (
              <li key={agent} className="rounded-full border border-hairline bg-card px-3 py-1 text-xs text-muted">
                {agent}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-center gap-3 p-1">
            <Button href={componentsPath}>Browse components</Button>
            <Button href={SITE.github} variant="outline">
              Star on GitHub
              <span aria-hidden>↗</span>
            </Button>
          </div>
        </div>
      </section>

      <div className="w-full space-y-12 px-5 pb-16">
        <ComponentWall />
        <div className="flex justify-center">
          <Button href={componentsPath} variant="outline">
            View all
          </Button>
        </div>
        <CopyPanel />
        <FeatureTiles />
      </div>
      <Crowd className="h-36 sm:h-44 md:max-h-[30svh]" />
    </>
  );
}
