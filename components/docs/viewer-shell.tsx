"use client";

import { useContext, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";
import type { Control } from "@/lib/registry";
import { componentsPath, previewPath } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { MORPH } from "./card-transition";
import { CloseModal } from "./modal";
import { CopyForAi, ICON_BUTTON, PostOnX, ShareLink } from "./page-actions";
import { FRAME, PANEL, STAGE_HEIGHT } from "./viewer-frame";

type ViewerShellProps = { slug: string; name: string; description: string; controls: Record<string, Control>; code: ReactNode };

const TABS = ["Preview", "Code"] as const;
const ROW = "relative flex h-12 shrink-0 items-center justify-between bg-ink/[.04] px-3 text-sm transition-colors focus-within:bg-ink/[.08]";

function ControlRow({ name, control, value, onChange }: { name: string; control: Control; value: Control["value"]; onChange: (value: Control["value"]) => void }) {
  const label = <span className="relative lowercase text-ink-muted first-letter:uppercase">{name.replace(/[A-Z]/g, " $&")}</span>;
  if (control.min !== undefined)
    return (
      <Squircle asChild cornerRadius={12}>
        <label className={ROW}>
          <span aria-hidden className="absolute inset-y-0 left-0 bg-ink/[.06] after:absolute after:right-1.5 after:top-4 after:h-4 after:w-px after:bg-ink/30" style={{ width: `${((Number(value) - control.min) / (control.max! - control.min)) * 100}%` }} />
          {label}
          <span className="relative tabular-nums">{String(value)}</span>
          <input type="range" min={control.min} max={control.max} step={control.step} value={Number(value)} onChange={(event) => onChange(Number(event.target.value))} className="absolute inset-0 cursor-ew-resize opacity-0" />
        </label>
      </Squircle>
    );
  const shown = control.options ? String(value) : value ? "On" : "Off";
  return (
    <Squircle asChild cornerRadius={12}>
      <label className={ROW}>
        {label}
        <span className="flex items-center gap-1 capitalize">
          {shown}
          <Image aria-hidden src="/icons/chevron-down.svg" alt="" width={16} height={16} />
        </span>
        <select value={shown} onChange={(event) => onChange(control.options ? event.target.value : event.target.value === "On")} className="absolute inset-0 cursor-pointer opacity-0">
          {(control.options ?? ["On", "Off"]).map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
    </Squircle>
  );
}

export function ViewerShell({ slug, name, description, controls, code }: ViewerShellProps) {
  const close = useContext(CloseModal);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Preview");
  const [tune, setTune] = useState({ props: {} as Record<string, Control["value"]>, round: 0 });
  const frame = useRef<HTMLIFrameElement>(null);

  const send = (next: typeof tune) => {
    setTune(next);
    frame.current!.contentWindow!.dispatchEvent(new CustomEvent("tune", { detail: next }));
  };
  const back = <Image src="/icons/arrow-left.svg" alt="" width={14} height={14} />;

  return (
    <Squircle asChild cornerRadius={28}>
      <div className={cn(FRAME, MORPH, "grid gap-1.5 lg:grid-cols-[minmax(0,1fr)_300px]")}>
        <div className={cn("relative", STAGE_HEIGHT)}>
          <div className="absolute inset-x-3 top-3 z-10 grid grid-cols-[2.5rem_1fr_2.5rem] items-center">
            {close ? (
              <button type="button" aria-label="Close" onClick={close} className={ICON_BUTTON}>{back}</button>
            ) : (
              <Link href={componentsPath} aria-label="All components" className={ICON_BUTTON}>{back}</Link>
            )}
            <div className="flex justify-self-center rounded-full bg-ink/[.06] p-1">
              {TABS.map((option) => (
                <button key={option} type="button" aria-pressed={tab === option} onClick={() => setTab(option)} className="rounded-full px-4 py-1.5 text-sm text-ink-muted transition-colors focus-ring aria-pressed:bg-white aria-pressed:text-ink">
                  {option}
                </button>
              ))}
            </div>
          </div>
          <Squircle asChild cornerRadius={22}>
            <iframe ref={frame} src={previewPath(slug)} title={`${name} preview`} hidden={tab !== "Preview"} className="size-full" />
          </Squircle>
          <div hidden={tab !== "Code"} className="absolute inset-x-1.5 bottom-1.5 top-16 space-y-2 overflow-y-auto overscroll-contain">
            {code}
          </div>
          {tab === "Preview" && (
            <div className="absolute bottom-3 right-3 flex gap-2">
              <button type="button" aria-label="Replay" onClick={() => send({ ...tune, round: tune.round + 1 })} className={ICON_BUTTON}>
                <Image src="/icons/reload.svg" alt="" width={16} height={16} />
              </button>
              <a href={previewPath(slug)} target="_blank" rel="noreferrer" aria-label="Open in a new tab" className={ICON_BUTTON}>
                <Image src="/icons/open.svg" alt="" width={16} height={16} />
              </a>
              <ShareLink slug={slug} />
              <PostOnX slug={slug} name={name} />
            </div>
          )}
        </div>
        <Squircle asChild cornerRadius={22}>
          <aside className={cn(PANEL, "flex flex-col gap-2 p-4 lg:overflow-y-auto")}>
            <h1 className="text-lg font-medium">{name}</h1>
            <p className="mb-2 line-clamp-3 text-sm text-ink-muted">{description}</p>
            {Object.entries(controls).map(([prop, control]) => (
              <ControlRow key={prop} name={prop} control={control} value={tune.props[prop] ?? control.value} onChange={(value) => send({ ...tune, props: { ...tune.props, [prop]: value } })} />
            ))}
            <CopyForAi slug={slug} className="mt-auto w-full shrink-0" />
          </aside>
        </Squircle>
      </div>
    </Squircle>
  );
}
