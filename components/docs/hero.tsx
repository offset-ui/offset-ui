import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HeroSilk } from "./hero-silk";

type HeroProps = { lines: string[]; intro: ReactNode; className?: string; children?: ReactNode };

export function Hero({ lines, intro, className, children }: HeroProps) {
  return (
    <section className={cn("relative isolate flex min-h-[clamp(520px,75svh,800px)] flex-col items-center justify-center px-4 pb-[95px] pt-[46px] text-center", className)}>
      <HeroSilk />
      <h1 className="text-balance font-[family-name:var(--font-jakarta)] text-[38px] font-semibold leading-[42px] tracking-[-0.0317em] text-ink sm:text-[52px] sm:leading-14">
        {lines.map((line) => (
          <span key={line} className="sm:block sm:whitespace-nowrap">
            {line}{" "}
          </span>
        ))}
      </h1>
      <p className="mt-4 max-w-[560px] text-base leading-[1.4] text-ink-muted">{intro}</p>
      {children}
    </section>
  );
}
