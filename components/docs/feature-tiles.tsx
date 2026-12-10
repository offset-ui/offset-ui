import { Squircle } from "@squircle-js/react";
import { LATEST } from "@/lib/registry";
import { CopyForAi } from "./page-actions";
import { Panel } from "./panel";

const PROMPT_LINES = ["w-4/5", "w-full", "w-3/5", "w-2/3"];
const TERMS = ["Personal projects", "Client work", "No credit needed"];
const TICK = "M3 8.5 6.5 12 13 4.5";

function Tile({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <Panel className="group min-h-[340px]">
      <div className="flex h-full flex-col gap-6 p-7">
        <div className="space-y-1">
          <h3 className="text-base font-medium">{title}</h3>
          <p className="text-sm leading-relaxed text-muted">{text}</p>
        </div>
        <div className="flex flex-1 items-center justify-center">{children}</div>
      </div>
    </Panel>
  );
}

export function FeatureTiles() {
  return (
    <section aria-label="Features" className="grid gap-3 md:grid-cols-3">
      <Tile title="Copy for AI" text="The prompt and the code for every component, ready for your agent.">
        <div className="w-full max-w-60 space-y-4">
          <div className="drop-shadow-[0_8px_12px_rgba(0,0,0,.08)]">
            <Squircle asChild cornerRadius={16}>
              <div className="space-y-2 bg-white p-4">
                {PROMPT_LINES.map((width) => (
                  <span key={width} className={`block h-2 rounded-full bg-foreground/10 ${width}`} />
                ))}
              </div>
            </Squircle>
          </div>
          <div className="flex justify-center">
            <CopyForAi slug={LATEST.slug} />
          </div>
        </div>
      </Tile>
      <Tile title="Free to use" text="MIT licensed, for personal and commercial work.">
        <ul className="space-y-2">
          {TERMS.map((term) => (
            <li key={term} className="flex items-center gap-2.5 rounded-full bg-white py-2 pl-2.5 pr-4 text-sm shadow-[0_8px_24px_-14px_rgba(0,0,0,.2)]">
              <svg aria-hidden viewBox="0 0 16 16" className="size-5 rounded-full bg-brand/10 p-1 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={TICK} pathLength={1} strokeDasharray={1} className="motion-safe:group-hover:animate-[draw_.5s_ease-out]" />
              </svg>
              {term}
            </li>
          ))}
        </ul>
      </Tile>
      <Tile title="Built from Figma" text="Every corner, shadow and spring matches the design.">
        <div className="flex items-end gap-5">
          {([
            ["Round", <div key="round" className="size-28 rounded-[28px] bg-white" />],
            [
              "Continuous",
              <Squircle key="continuous" asChild cornerRadius={28}>
                <div className="size-28 bg-white" />
              </Squircle>,
            ],
          ] as const).map(([label, shape]) => (
            <div key={label} className="space-y-2 text-center text-xs text-muted">
              <div className="drop-shadow-[0_8px_12px_rgba(0,0,0,.1)] transition-transform duration-500 group-hover:rotate-6">
                {shape}
              </div>
              {label}
            </div>
          ))}
        </div>
      </Tile>
    </section>
  );
}
