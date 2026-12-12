"use client";

import { useContext, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import { Tuned } from "@/components/demos/tuned";
import type { Control } from "@/lib/registry";
import { componentsPath, previewPath } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { MORPH } from "./card-transition";
import { DemoStage } from "./demo-stage";
import { CloseModal } from "./modal";
import { CopyForAi, ICON_BUTTON, PostOnX, ShareLink } from "./page-actions";
import { FRAME, PANEL } from "./viewer-frame";

type ViewerShellProps = { slug: string; name: string; description: string; controls: Record<string, Control>; code: ReactNode };

const TABS = ["Preview", "Code"] as const;
const ROW = "relative flex h-9 shrink-0 items-center justify-between gap-3 overflow-hidden bg-ink/[.04] px-3 text-sm tracking-[-0.1px] transition-colors focus-within:bg-ink/[.07]";
const FILL = "absolute inset-y-0 left-0 min-w-3 bg-ink/[.07] after:absolute after:right-1.5 after:top-2.5 after:h-4 after:w-0.5 after:rounded-full after:bg-ink";
const SWITCH = "relative h-5 w-9 shrink-0 rounded-full bg-ink/15 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-ink peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-ink/30 motion-reduce:transition-none motion-reduce:after:transition-none";
const INPUT = "absolute inset-0 opacity-0";
const TALL = "h-[calc(100svh-9rem)] min-h-[420px]";
const LAYOUT = {
  auto: { frame: "gap-0 lg:gap-1.5 lg:grid-cols-[minmax(0,1fr)_300px]", stage: TALL, panel: "grid-rows-[0fr] max-lg:invisible" },
  open: { frame: "gap-1.5 lg:grid-cols-[minmax(0,1fr)_300px]", stage: "h-[56svh] min-h-[360px]", panel: "grid-rows-[1fr]" },
  closed: { frame: "gap-0 lg:grid-cols-[minmax(0,1fr)_0px]", stage: TALL, panel: "invisible grid-rows-[0fr]" },
};

function ControlRow({ name, control, value, onChange }: { name: string; control: Control; value: Control["value"]; onChange: (value: Control["value"]) => void }) {
  const Row = control.swatches ? "div" : "label";

  return (
    <Squircle asChild cornerRadius={8}>
      <Row className={ROW}>
        {control.min !== undefined && <span aria-hidden className={FILL} style={{ width: `${((Number(value) - control.min) / (control.max! - control.min)) * 100}%` }} />}
        <span className="relative shrink-0 lowercase text-ink-muted first-letter:uppercase">{name.replace(/[A-Z]/g, " $&")}</span>
        {control.swatches ? (
          <span role="radiogroup" aria-label={name} className="relative flex gap-2">
            {control.swatches.map((color) => (
              <input key={color} type="radio" name={name} aria-label={color} checked={value === color} onChange={() => onChange(color)} style={{ background: color }} className="size-4 cursor-pointer appearance-none rounded-full outline-none ring-offset-1 checked:ring-2 checked:ring-ink focus-visible:ring-2 focus-visible:ring-ink/40" />
            ))}
          </span>
        ) : control.min !== undefined ? (
          <>
            <span className="relative tabular-nums">{String(value)}</span>
            <input type="range" min={control.min} max={control.max} step={control.step} value={Number(value)} onChange={(event) => onChange(Number(event.target.value))} className={cn(INPUT, "cursor-ew-resize")} />
          </>
        ) : control.options ? (
          <>
            <span className="flex items-center gap-1 capitalize">
              {value}
              <Image aria-hidden src="/icons/chevron-down.svg" alt="" width={16} height={16} />
            </span>
            <select value={String(value)} onChange={(event) => onChange(event.target.value)} className={cn(INPUT, "cursor-pointer")}>
              {control.options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </>
        ) : typeof value === "boolean" ? (
          <>
            <input type="checkbox" role="switch" checked={value} onChange={(event) => onChange(event.target.checked)} className={cn(INPUT, "peer cursor-pointer")} />
            <span aria-hidden className={SWITCH} />
          </>
        ) : (
          <input type="text" value={String(value)} onChange={(event) => onChange(event.target.value)} spellCheck={false} placeholder="None" className="relative min-w-0 flex-1 bg-transparent text-right outline-none" />
        )}
      </Row>
    </Squircle>
  );
}

export function ViewerShell({ slug, name, description, controls, code }: ViewerShellProps) {
  const close = useContext(CloseModal);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Preview");
  const [panel, setPanel] = useState<keyof typeof LAYOUT>("auto");
  const layout = LAYOUT[panel];
  const [props, setProps] = useState<Record<string, Control["value"]>>({});
  const back = <Image src="/icons/arrow-left.svg" alt="" width={14} height={14} />;

  return (
    <Squircle asChild cornerRadius={24}>
      <div className={cn(FRAME, MORPH, "grid transition-[grid-template-columns,gap] duration-500 ease-spring motion-reduce:transition-none", layout.frame)}>
        <div className={cn("relative min-w-0 transition-[height] duration-500 ease-spring motion-reduce:transition-none lg:h-[min(800px,calc(100dvh-9.5rem))]", layout.stage)}>
          <div className="absolute inset-x-1.5 top-1.5 z-10 grid grid-cols-[1fr_auto_1fr] items-center">
            {close ? (
              <button type="button" aria-label="Close" onClick={close} className={ICON_BUTTON}>{back}</button>
            ) : (
              <Link href={componentsPath} aria-label="All components" className={ICON_BUTTON}>{back}</Link>
            )}
            <div className="flex rounded-full bg-ink/[.06] p-0.5">
              {TABS.map((option) => (
                <button key={option} type="button" aria-pressed={tab === option} onClick={() => setTab(option)} className="rounded-full px-4 py-1.5 text-sm text-ink-muted transition-colors focus-ring aria-pressed:bg-white aria-pressed:text-ink">
                  {option}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              {tab === "Preview" && (
                <a href={previewPath(slug)} target="_blank" rel="noreferrer" aria-label="Open full screen" title="Open full screen" className={ICON_BUTTON}>
                  <Image src="/icons/fullscreen.svg" alt="" width={16} height={16} />
                </a>
              )}
              {panel === "closed" && (
                <button type="button" aria-label="Show controls" title="Show controls" onClick={() => setPanel("open")} className={cn(ICON_BUTTON, "transition-[opacity,transform] duration-300 starting:opacity-0 max-lg:hidden")}>
                  <Image src="/icons/panel-collapse.svg" alt="" width={24} height={24} />
                </button>
              )}
            </div>
          </div>
          <Squircle asChild cornerRadius={22}>
            <div hidden={tab !== "Preview"} className="size-full bg-stage">
              <Tuned value={props}>
                <DemoStage slug={slug} className="h-[calc(100%-7rem)] translate-y-14" />
              </Tuned>
            </div>
          </Squircle>
          {tab === "Code" && <div className="absolute inset-x-1.5 bottom-1.5 top-[70px] space-y-2 overflow-y-auto overscroll-contain motion-safe:animate-[page-enter_0.3s_var(--ease-spring)]">{code}</div>}
          {tab === "Preview" && (
            <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-end gap-1.5 lg:gap-2">
              {panel !== "open" && (
                <div className="mr-auto flex min-w-0 items-center gap-1.5 lg:hidden">
                  <span className="flex h-9 min-w-0 items-center rounded-full bg-white px-4 text-sm tracking-[-0.1px]">
                    <span className="truncate">{name}</span>
                  </span>
                  <button type="button" aria-label="Show controls" onClick={() => setPanel("open")} className={cn(ICON_BUTTON, "shrink-0")}>
                    <Image src="/icons/filters.svg" alt="" width={20} height={20} />
                  </button>
                </div>
              )}
              <ShareLink slug={slug} />
              <PostOnX slug={slug} name={name} />
              {panel !== "open" && <CopyForAi slug={slug} className="size-9 shrink-0 px-0 lg:hidden [&_img]:size-5 [&_span]:sr-only" />}
            </div>
          )}
        </div>
        <div className={cn("grid min-w-0 overflow-hidden transition-[grid-template-rows,visibility] duration-500 ease-spring motion-reduce:transition-none lg:grid-rows-[1fr]", layout.panel)}>
          <Squircle asChild cornerRadius={20}>
            <aside className={cn(PANEL, "flex min-h-0 flex-col gap-2 overflow-hidden p-4 transition-[padding] duration-500 ease-spring motion-reduce:transition-none lg:w-[300px] lg:overflow-y-auto", panel !== "open" && "max-lg:py-0")}>
              <div className="flex items-center gap-2.5">
                <h1 className="flex-1 text-lg font-medium">{name}</h1>
                <button type="button" aria-label="Hide controls" title="Hide controls" onClick={() => setPanel("closed")} className="rounded-md focus-ring">
                  <Image src="/icons/panel-collapse.svg" alt="" width={24} height={24} />
                </button>
              </div>
              <p className="mb-5 line-clamp-3 text-sm tracking-[-0.1px] text-ink-muted">{description}</p>
              {Object.entries(controls).map(([prop, control]) => (
                <ControlRow key={prop} name={prop} control={control} value={props[prop] ?? control.value} onChange={(value) => setProps({ ...props, [prop]: value })} />
              ))}
              <CopyForAi slug={slug} className="mt-auto w-full shrink-0" />
            </aside>
          </Squircle>
        </div>
      </div>
    </Squircle>
  );
}
