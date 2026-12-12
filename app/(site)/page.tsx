import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/docs/hero";
import { HeroTags } from "@/components/docs/hero-tags";
import { HomeFaq } from "@/components/docs/home-faq";
import { HomeWall } from "@/components/docs/home-wall";
import { NAV } from "@/lib/registry";
import { componentsPath } from "@/lib/routes";

const AGENTS = ["Claude", "Cursor", "Codex", "Antigravity"];
const PILL = "inline-flex h-10 items-center rounded-full px-5 text-sm font-medium tracking-[-0.1px] focus-ring-offset";

const INTRO = (
  <>
    Original components & Interactions crafted by a <span className="text-ink">designer</span>, each with the prompt and the code to rebuild it in your <span className="text-ink">AI agent</span> of choice.
  </>
);

export default function Home() {
  return (
    <>
      <Hero lines={["Make Interfaces people", "want to touch twice"]} intro={INTRO}>
        <ul aria-label="Works with" className="mt-7 flex gap-2">
          {AGENTS.map((agent) => (
            <li key={agent}>
              <Image src={`/agents/${agent.toLowerCase()}.svg`} alt={agent} width={28} height={28} />
            </li>
          ))}
        </ul>
        <Link href={componentsPath} className={`${PILL} mt-8 bg-ink text-white transition-opacity hover:opacity-85`}>
          Browse Components
        </Link>
        <HeroTags className="mt-14 max-sm:grid max-sm:grid-cols-2 max-sm:justify-items-center" />
      </Hero>

      <div className="flex w-full flex-col gap-4 px-5 pb-20 pt-3">
        <HomeWall items={NAV} />
        <div className="flex justify-center py-4">
          <Link href={componentsPath} className={`${PILL} border border-edge text-ink transition-colors hover:bg-ink/[.03]`}>
            View all
          </Link>
        </div>
        <HomeFaq />
      </div>
    </>
  );
}
