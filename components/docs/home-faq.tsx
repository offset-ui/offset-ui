import type { ReactNode } from "react";
import Image from "next/image";
import { SITE } from "@/lib/site";
import { SmartLink } from "./smart-link";

const LINK = "rounded-sm text-ink underline decoration-from-font underline-offset-2 focus-ring";

const FAQS: [string, ReactNode][] = [
  ["What is Offset UI?", "A growing collection of open-source React components and interactions, designed in Figma and built pixel-for-pixel, with motion you will remember."],
  ["Is it free to use?", "Yes. Offset UI is open source under the MIT license, so you can use every component in personal and commercial projects."],
  ["How do I add a component to my project?", `Open a component, copy its code into your project and install the few packages it needs: ${SITE.install}`],
  ["What is the Copy for AI prompt?", "Every component page has a ready-made prompt. Paste it into Claude, Cursor, Codex or Antigravity and your AI agent rebuilds the component in your own project."],
  ["Does it only work with Next.js?", "No. Components use only React, motion and a few small helpers, with no Next.js-only APIs, so they work in any React project."],
  [
    "Can I request a component?",
    <>
      Yes, please do.{" "}
      <SmartLink href={SITE.requestComponent} className={LINK}>
        Open a request on GitHub
      </SmartLink>{" "}
      and I will take a look.
    </>,
  ],
];

export function HomeFaq() {
  return (
    <section aria-labelledby="faq-title" className="mx-auto mt-20 w-full max-w-[640px] pb-10 text-sm tracking-[-0.1px]">
      <h2 id="faq-title" className="mb-10 text-center text-[28px] leading-9 font-medium tracking-[-0.45px] text-ink">
        Questions
      </h2>
      {FAQS.map(([question, answer]) => (
        <details key={question} name="faq" className="faq group border-b border-edge first:border-t">
          <summary className="flex min-h-[55px] cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-ink focus-ring [&::-webkit-details-marker]:hidden">
            {question}
            <Image aria-hidden src="/icons/chevron-down.svg" alt="" width={16} height={16} className="shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <p className="max-w-[560px] pb-5 leading-[1.5] text-ink-muted">{answer}</p>
        </details>
      ))}
      <p className="mt-8 text-center text-ink-muted">
        Something else?{" "}
        <a href={`mailto:${SITE.socials.email}`} className={LINK}>
          Write to the designer
        </a>
        .
      </p>
    </section>
  );
}
