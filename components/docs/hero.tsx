import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HeroSilk } from "./hero-silk";

type HeroProps = { lines: string[]; intro: ReactNode; className?: string };

export function Hero({ lines, intro, className }: HeroProps) {
  return (
    <section className={cn("relative isolate flex min-h-[clamp(520px,75svh,800px)] flex-col items-center justify-center px-4 pb-[95px] pt-[46px] text-center", className)}>
      <HeroSilk />
      <h1 className="display-title">
        {lines.map((line) => (
          <span key={line} className="sm:block sm:whitespace-nowrap">
            {line}{" "}
          </span>
        ))}
      </h1>
      <p className="mt-4 max-w-[560px] text-base leading-[1.4] text-ink-muted">{intro}</p>
    </section>
  );
}
