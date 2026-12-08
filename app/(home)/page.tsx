import { Button } from "@/components/docs/button";
import { HeroSilk } from "@/components/docs/hero-silk";
import { HomeWall } from "@/components/docs/home-wall";
import { NAV } from "@/lib/registry";
import { componentsPath } from "@/lib/routes";

const PRIMARY = "h-8 bg-ink px-4 text-xs tracking-[-0.1px] hover:bg-ink/85";
const OUTLINE = "h-8 px-4 text-xs tracking-[0.02px] [--ring:var(--line)]";

export default function Home() {
  return (
    <>
      <section className="relative isolate flex min-h-[635px] flex-col items-center justify-center px-4 py-16 text-center">
        <HeroSilk />
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-[32px] leading-10 tracking-[-0.034375em] text-ink sm:text-5xl sm:leading-14">
            <span className="block whitespace-nowrap">Make Interfaces people</span>
            <span className="block whitespace-nowrap">
              want to <em className="font-[family-name:var(--font-poppins)] font-medium tracking-[-0.0833em]">touch twice</em>
            </span>
          </h1>
          <p className="max-w-[560px] text-base leading-[1.4] text-ink-muted">
            Original components crafted by a <span className="text-ink">designer</span>, each with the prompt and the code to rebuild it in your AI agent of choice. <span className="text-info">MIT licensed.</span> Free to use for personal and commercial use.
          </p>
          <div className="p-1">
            <Button href={componentsPath} className={PRIMARY}>
              Browse Components
            </Button>
          </div>
        </div>
      </section>

      <div className="flex w-full flex-col gap-4 px-5 pb-20 pt-3">
        <HomeWall items={NAV} />
        <div className="flex justify-center py-1">
          <Button href={componentsPath} variant="outline" className={OUTLINE}>
            View All
          </Button>
        </div>
      </div>
    </>
  );
}
