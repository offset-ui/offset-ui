import type { Metadata } from "next";
import { Hero } from "@/components/docs/hero";
import { HomeWall } from "@/components/docs/home-wall";
import { COMPONENTS, NAV } from "@/lib/registry";
import { SITE } from "@/lib/site";

const DESCRIPTION = "Every component, each with the prompt and the code to rebuild it in your AI agent of choice.";

export const metadata: Metadata = { title: `All components · ${SITE.name}`, description: DESCRIPTION };

const INTRO = (
  <>
    <span className="text-ink">{COMPONENTS.length} interactive React components</span>, live and tunable. Open any one to try it and copy its <span className="text-ink">code</span> or <span className="text-ink">AI prompt</span>.
  </>
);

export default function ComponentsIndex() {
  return (
    <>
      <Hero lines={["Every Component,", "ready to touch"]} intro={INTRO} className="min-h-[clamp(400px,58svh,560px)]" />
      <div className="mx-auto flex w-full max-w-[1720px] flex-col gap-4 px-5 pb-20 pt-3 sm:px-9">
        <HomeWall items={NAV} filters />
      </div>
    </>
  );
}
