import Image from "next/image";
import { Squircle } from "@squircle-js/react";
import { getProps, type PropRow } from "@/lib/props";
import { requireComponent } from "@/lib/registry";
import { describeSetup } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { CopyButton } from "./code-actions";
import { CodeBlock } from "./code-block";
import { FRAME, PANEL } from "./viewer-frame";
import { ViewerShell } from "./viewer-shell";

const CHIP = "rounded border border-ink/[.05] px-2 py-0.5 font-mono text-xs";
const NAME = { title: "Name", className: "w-52", cell: (row: PropRow) => <code className={cn(CHIP, "border-transparent bg-ink/[.05]")}>{row.name}</code> };
const TYPE = { title: "Type", className: "font-mono text-xs text-ink-muted", cell: (row: PropRow) => row.type };
const DEFAULT = { title: "Default", className: "", cell: (row: PropRow) => row.default && <code className={CHIP}>{row.default}</code> };
const DESCRIPTION = { title: "Description", className: "min-w-64 text-ink-muted", cell: (row: PropRow) => row.description };
const TABLES = [
  { title: "Settings", events: false, columns: [NAME, TYPE, DEFAULT, DESCRIPTION] },
  { title: "Events", events: true, columns: [{ ...NAME, title: "Event" }, DESCRIPTION] },
];

export function ComponentViewer({ slug }: { slug: string }) {
  const entry = requireComponent(slug);
  const { requirements, install, source, utilsFile, utils, assets, notes } = describeSetup(entry);
  const rows = getProps(entry).filter((row) => row.name !== "className");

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
      <Squircle asChild cornerRadius={12}>
        <details name={`code-${slug}`} open={i === 0} className="group bg-white">
          <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm focus-ring">
            <Image aria-hidden src="/icons/chevron-down.svg" alt="" width={16} height={16} className="-rotate-90 transition-transform group-open:rotate-0" />
            {title}
          </summary>
          <div className="space-y-2 px-1.5 pb-1.5">{body}</div>
        </details>
      </Squircle>
      {title !== "How it works" && <CopyButton label={`Copy ${title.toLowerCase()}`} />}
    </div>
  ));

  return (
    <div className="space-y-4">
      <ViewerShell slug={slug} name={entry.name} description={entry.description} controls={entry.controls ?? {}} code={code} />
      <Squircle asChild cornerRadius={24}>
        <div className={FRAME}>
          <Squircle asChild cornerRadius={20}>
            <section className={cn(PANEL, "space-y-7 p-5 md:p-7")}>
              <div className="max-w-2xl space-y-1 text-sm leading-relaxed text-ink-muted">
                <h2 className="text-lg font-medium text-ink">{entry.name}</h2>
                <p>{entry.description}</p>
              </div>
              {TABLES.map(({ title, events, columns }) => {
                const shown = rows.filter((row) => /^on[A-Z]/.test(row.name) === events);
                if (!shown.length) return null;
                return (
                  <div key={title} className="space-y-3">
                    <h3 className="text-sm font-medium text-ink">{title}</h3>
                    <Squircle asChild cornerRadius={16}>
                      <div className="bg-hairline p-px">
                        <Squircle asChild cornerRadius={15}>
                          <div className="overflow-x-auto bg-white">
                            <table className="w-full text-left text-sm">
                              <thead className="text-xs text-ink-muted">
                                <tr>
                                  {columns.map((column) => (
                                    <th key={column.title} className="px-4 py-3 font-medium">{column.title}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {shown.map((row) => (
                                  <tr key={row.name} className="border-t border-hairline align-top">
                                    {columns.map((column) => (
                                      <td key={column.title} className={cn("px-4 py-3", column.className)}>{column.cell(row)}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </Squircle>
                      </div>
                    </Squircle>
                  </div>
                );
              })}
            </section>
          </Squircle>
        </div>
      </Squircle>
    </div>
  );
}
