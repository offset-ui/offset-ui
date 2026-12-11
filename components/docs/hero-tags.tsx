import type { ReactNode } from "react";
import { Squircle } from "@squircle-js/react";
import { repoUrl, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SmartLink } from "./smart-link";

const TAGS: [string, string, ReactNode][] = [
  [
    "React",
    "https://react.dev",
    <>
      <ellipse cx="8" cy="8" rx="6.5" ry="2.6" />
      <ellipse cx="8" cy="8" rx="6.5" ry="2.6" transform="rotate(60 8 8)" />
      <ellipse cx="8" cy="8" rx="6.5" ry="2.6" transform="rotate(120 8 8)" />
      <circle cx="8" cy="8" r="0.8" fill="currentColor" />
    </>,
  ],
  [
    "Next.js Ready",
    "https://nextjs.org",
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M6 10.8V5.2l4 5.6V5.2" />
    </>,
  ],
  [
    "Open Sourced",
    SITE.github,
    <>
      <circle cx="5" cy="3.5" r="1.5" />
      <circle cx="5" cy="12.5" r="1.5" />
      <circle cx="11" cy="6" r="1.5" />
      <path d="M5 5v6M11 7.5c0 2.5-3 3-6 3.5" />
    </>,
  ],
  [
    "MIT Licensed",
    repoUrl("/blob/main/LICENSE"),
    <>
      <path d="M4 1.75h5l3 3v9.5H4z" />
      <path d="M9 1.75v3h3M6 9.2l1.6 1.6 2.6-3" />
    </>,
  ],
];

export function HeroTags({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-2", className)}>
      {TAGS.map(([label, href, icon], index) => (
        <li key={label}>
          <Squircle asChild cornerRadius={8}>
            <SmartLink
              href={href}
              style={{ animationDelay: `${300 + index * 70}ms` }}
              className="inline-flex h-8 items-center gap-1.5 bg-tint pl-2.5 pr-3 text-sm font-medium tracking-[-0.1px] text-ink/80 transition-[translate,background-color,color] duration-200 hover:-translate-y-0.5 hover:bg-ink/10 hover:text-ink focus-ring motion-reduce:transition-none motion-safe:animate-[rise_0.6s_cubic-bezier(0.22,1,0.36,1)_backwards]"
            >
              <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                {icon}
              </svg>
              {label}
            </SmartLink>
          </Squircle>
        </li>
      ))}
    </ul>
  );
}
