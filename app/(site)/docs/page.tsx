import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { CodeBlock } from "@/components/docs/code-block";
import { COMPONENTS, requireComponent } from "@/lib/registry";
import { componentPath, componentsPath } from "@/lib/routes";
import { describeBaseSetup } from "@/lib/setup";
import { repoUrl, SITE } from "@/lib/site";

const DESCRIPTION = "Install the shared dependencies once, then copy any Offset UI component into your project, or hand its prompt to your AI agent.";

export const metadata: Metadata = { title: `Getting started · ${SITE.name}`, description: DESCRIPTION };

const AGENTS = ["Claude", "Cursor", "Codex", "Antigravity"];
const EXAMPLE = requireComponent("checklist");
const LINK = "rounded-sm text-ink underline decoration-edge underline-offset-4 transition-colors hover:decoration-ink focus-ring";
const STEP = "grid size-7 shrink-0 place-items-center rounded-full bg-tint font-mono text-xs text-ink";

export default function Docs() {
  const { requirements, install, utilsFile, utils, licenceNote } = describeBaseSetup();

  const sections: [string, string, ReactNode][] = [
    [
      "requirements",
      "Requirements",
      <p key="requirements">
        Offset UI components are written for <span className="text-ink">{requirements}</span>. They work in any React project: Next.js, Vite, Remix or plain React.
      </p>,
    ],
    ["install", "Install the dependencies", <CodeBlock key="install" code={install} lang="bash" />],
    [
      "utils",
      "Add the cn helper",
      <>
        <p>
          Every component merges class names with one small helper. Add it once at <code className="font-mono text-[13px] text-ink">{utilsFile}</code>.
        </p>
        <CodeBlock code={utils} />
      </>,
    ],
    [
      "component",
      "Copy a component",
      <>
        <p>
          Open any component, switch to the <span className="text-ink">Code</span> tab and copy the file into <code className="font-mono text-[13px] text-ink">components/ui</code>. Each component is a single file with no hidden layers. {licenceNote}
        </p>
        <CodeBlock code={EXAMPLE.usage} />
        <p>
          Try it with the{" "}
          <Link href={componentPath(EXAMPLE.slug)} className={LINK}>
            {EXAMPLE.name}
          </Link>
          , then browse the other {COMPONENTS.length - 1}.
        </p>
      </>,
    ],
    [
      "ai",
      "Or use Copy for AI",
      <>
        <p>
          Every component page has a <span className="text-ink">Copy for AI</span> button. It copies a complete prompt with the code, the props and the setup steps, so your coding agent can add the component to your project and adapt it to your stack.
        </p>
        <div className="flex items-center gap-3 text-sm">
          Works with
          <span className="flex gap-1.5">
            {AGENTS.map((agent) => (
              <Image key={agent} src={`/agents/${agent.toLowerCase()}.svg`} alt={agent} width={24} height={24} />
            ))}
          </span>
        </div>
      </>,
    ],
    [
      "customise",
      "Customise it",
      <ul key="customise" className="list-disc space-y-1.5 pl-5 marker:text-hint">
        <li>
          <span className="text-ink">Props</span> are listed on each component page, and the live controls let you try them before you copy.
        </li>
        <li>
          <span className="text-ink">Colours</span> go in one <code className="font-mono text-[13px] text-ink">colors</code> prop. Shades are derived for you.
        </li>
        <li>
          <span className="text-ink">Size</span> follows the container. Pass <code className="font-mono text-[13px] text-ink">className</code> where the component fills its parent.
        </li>
        <li>
          <span className="text-ink">Motion</span> respects reduced-motion settings, and keyboard and screen reader support are built in.
        </li>
      </ul>,
    ],
    [
      "licence",
      "Licence",
      <p key="licence">
        The component code is MIT licensed: free for personal and commercial work.{" "}
        <a href={repoUrl("/blob/main/LICENSE")} target="_blank" rel="noreferrer" className={LINK}>
          Read the licence
        </a>
        .
      </p>,
    ],
  ];

  return (
    <div className="mx-auto grid w-full max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-12 px-5 pt-14 pb-24 sm:px-9 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-20 lg:pt-20">
      <nav aria-label="On this page" className="max-lg:hidden">
        <ul className="sticky top-28 space-y-1 text-sm">
          <li className="pb-2 text-xs font-medium tracking-[0.04em] text-hint uppercase">On this page</li>
          {sections.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`} className="block rounded-md py-1 text-ink-muted transition-colors hover:text-ink focus-ring">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="max-w-[680px]">
        <p className="text-sm font-medium text-hint">Docs</p>
        <h1 className="display-title mt-3 sm:text-[44px] sm:leading-[48px]">Getting started</h1>
        <p className="mt-4 text-base leading-[1.5] text-ink-muted">{DESCRIPTION}</p>

        <ol className="mt-14 space-y-14">
          {sections.map(([id, title, body], i) => (
            <li key={id} id={id} className="scroll-mt-28">
              <h2 className="flex items-center gap-3 text-lg font-medium tracking-[-0.01em] text-ink">
                <span aria-hidden className={STEP}>
                  {i + 1}
                </span>
                {title}
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-[26px] text-ink-muted sm:pl-10">{body}</div>
            </li>
          ))}
        </ol>

        <Squircle asChild cornerRadius={16}>
          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 bg-wash p-6">
            <div>
              <p className="font-medium text-ink">Ready to build?</p>
              <p className="text-sm text-ink-muted">{COMPONENTS.length} components, live and tunable.</p>
            </div>
            <Squircle asChild cornerRadius={12}>
              <Link href={componentsPath} className="button-primary">
                Browse components
              </Link>
            </Squircle>
          </div>
        </Squircle>
      </article>
    </div>
  );
}
