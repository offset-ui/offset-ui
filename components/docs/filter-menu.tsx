"use client";

import { useId } from "react";
import Image from "next/image";
import { Squircle } from "@squircle-js/react";

type FilterMenuProps = { label: string; value: string; options: string[]; onChange: (value: string) => void };

const POPOVER =
  "inset-auto m-0 mt-2 min-w-44 origin-top-left -translate-y-1 scale-95 overflow-visible border-0 bg-transparent p-0 text-ink opacity-0 drop-shadow-[0_8px_20px_rgb(0_0_0/0.1)] transition-[opacity,translate,scale,display,overlay] transition-discrete duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] [position-area:bottom_span-right] [position-try-fallbacks:flip-inline] open:translate-y-0 open:scale-100 open:opacity-100 starting:open:-translate-y-1 starting:open:scale-95 starting:open:opacity-0 motion-reduce:transition-none";

export function FilterMenu({ label, value, options, onChange }: FilterMenuProps) {
  const id = useId();
  return (
    <div className="group">
      <button
        type="button"
        popoverTarget={id}
        aria-label={`${label}: ${value}`}
        className="flex h-9 items-center gap-1 rounded-full bg-wash px-4 text-sm tracking-[-0.1px] text-ink transition-colors duration-150 focus-ring group-has-[:popover-open]:bg-ink/10 hover:bg-ink/10"
      >
        {value}
        <Image aria-hidden src="/icons/chevron-down.svg" alt="" width={16} height={16} className="transition-transform duration-200 group-has-[:popover-open]:rotate-180 motion-reduce:transition-none" />
      </button>
      <div id={id} popover="auto" className={POPOVER}>
        <Squircle asChild cornerRadius={16}>
          <div className="bg-[rgb(29_29_29/0.08)] p-px">
            <Squircle asChild cornerRadius={15}>
              <div className="bg-background p-[5px]">
                {options.map((option) => (
                  <Squircle key={option} asChild cornerRadius={10}>
                    <button
                      type="button"
                      popoverTarget={id}
                      popoverTargetAction="hide"
                      aria-pressed={option === value}
                      onClick={() => onChange(option)}
                      className="flex h-9 w-full items-center justify-between gap-6 whitespace-nowrap px-3 text-left text-sm tracking-[-0.1px] transition-colors focus-ring hover:bg-wash"
                    >
                      {option}
                      {option === value && <span aria-hidden>✓</span>}
                    </button>
                  </Squircle>
                ))}
              </div>
            </Squircle>
          </div>
        </Squircle>
      </div>
    </div>
  );
}
