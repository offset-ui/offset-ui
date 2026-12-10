import Image from "next/image";
import { Squircle } from "@squircle-js/react";
import { getProps } from "@/lib/props";
import { requireComponent } from "@/lib/registry";
import { describeSetup } from "@/lib/setup";
import { repoUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CopyButton } from "./code-actions";
import { CodeBlock } from "./code-block";
import { SmartLink } from "./smart-link";
import { FRAME, PANEL } from "./viewer-frame";
import { ViewerShell } from "./viewer-shell";

const COLUMNS = ["Name", "Type", "Default", "Description"];
const CHIP = "rounded bg-ink/[.05] px-2 py-1 font-mono text-xs";

export function ComponentViewer({ slug }: { slug: string }) {
  const entry = requireComponent(slug);
  const { requirements, install, source, utilsFile, utils, assets, notes } = describeSetup(entry);
  const rows = getProps(entry);

  const sections = [
    {
      title: "Install",
      body: (
        <>
          <CodeBlock code={install} lang="bash" />
          <p className="px-2 text-sm text-ink-muted">Add the cn helper as {utilsFile}</p>
          <CodeBlock code={utils} />
        </>
      ),
    },
    { title: "Usage", body: <CodeBlock code={entry.usage} /> },
    { title: "Code", body: <CodeBlock code={source} /> },
    {
      title: "How it works",
      body: (
        <ul className="list-disc space-y-1 px-6 pb-2 text-sm text-ink-muted">
          {[`Requires ${requirements}.`, `Copy ${entry.file} into your project.`, ...(assets ? [`Copy the folder ${assets} too; it holds the artwork.`] : []), ...notes].map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ),
    },
  ];
  const code = sections.map(({ title, body }, i) => (
    <div key={title} className="relative">
      <Squircle asChild cornerRadius={16}>
        <details name={`code-${slug}`} open={i === 0} className="group bg-white">
          <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm focus-ring">
            <Image aria-hidden src="/icons/chevron-down.svg" alt="" width={16} height={16} className="-rotate-90 transition-transform group-open:rotate-0" />
            {title}
          </summary>
          <div className="space-y-2 px-2 pb-2">{body}</div>
        </details>
      </Squircle>
      {title !== "How it works" && <CopyButton label={`Copy ${title.toLowerCase()}`} />}
    </div>
  ));

  return (
    <div className="space-y-2">
      <ViewerShell slug={slug} name={entry.name} description={entry.description} controls={entry.controls ?? {}} code={code} />
      <Squircle asChild cornerRadius={28}>
        <div className={FRAME}>
          <Squircle asChild cornerRadius={22}>
            <section className={cn(PANEL, "space-y-6 p-5 md:p-7")}>
              <div className="max-w-2xl space-y-3 text-sm leading-relaxed text-ink-muted">
                <h2 className="text-lg font-medium text-ink">{entry.name}</h2>
                <p>{entry.description}</p>
                <p>
                  Free under MIT.{" "}
                  <SmartLink href={repoUrl("/blob/main/LICENSE")} className="rounded-sm text-ink focus-ring">
                    Licence
                  </SmartLink>
                </p>
              </div>
              {rows.length > 0 && (
                <Squircle asChild cornerRadius={16}>
                  <div className="bg-hairline p-px">
                    <Squircle asChild cornerRadius={15}>
                      <div className="overflow-x-auto bg-white">
                        <table className="w-full text-left text-sm">
                          <thead className="text-xs text-ink-muted">
                            <tr>
                              {COLUMNS.map((column) => (
                                <th key={column} className="px-4 py-3 font-medium">{column}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((row) => (
                              <tr key={row.name} className="border-t border-hairline align-top">
                                <td className="px-4 py-3"><code className={CHIP}>{row.name}</code></td>
                                <td className="px-4 py-3 font-mono text-xs text-ink-muted">{row.type}</td>
                                <td className="px-4 py-3">{row.default && <code className={CHIP}>{row.default}</code>}</td>
                                <td className="min-w-64 px-4 py-3 text-ink-muted">{row.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Squircle>
                  </div>
                </Squircle>
              )}
            </section>
          </Squircle>
        </div>
      </Squircle>
    </div>
  );
}
