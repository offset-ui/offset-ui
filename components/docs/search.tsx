"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Squircle } from "@squircle-js/react";
import type { NavItem } from "@/lib/registry";
import { componentPath, thumbnailPath } from "@/lib/routes";

const LATEST_COUNT = 6;
const LABEL = "text-xs font-semibold uppercase tracking-[0.04em] text-ink-muted";

export function Search({ items, className, radius = 12, children }: { items: NavItem[]; className: string; radius?: number; children: ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>();
  const [active, setActive] = useState(0);

  const needle = query.trim().toLowerCase();
  const filtering = needle !== "" || category !== undefined;
  const results = filtering
    ? items
        .filter((item) => (!category || item.category === category) && `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(needle))
        .sort((a, b) => Number(!a.name.toLowerCase().includes(needle)) - Number(!b.name.toLowerCase().includes(needle)))
    : items.slice(0, LATEST_COUNT);
  const categories = [...new Set(items.map((item) => item.category))];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]");
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !typing && !dialog.current?.open) {
        e.preventDefault();
        dialog.current?.showModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (slug: string) => {
    dialog.current?.close();
    router.push(componentPath(slug), { scroll: false });
  };
  const filter = (next: string | undefined) => {
    setCategory(next);
    setActive(0);
  };

  const trigger = (
    <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Search components" className={className}>
      {children}
    </button>
  );

  return (
    <>
      <Squircle asChild cornerRadius={radius}>{trigger}</Squircle>

      <dialog
        ref={dialog}
        aria-label="Search components"
        onClose={() => {
          setQuery("");
          filter(undefined);
        }}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto mt-3 w-[min(600px,calc(100%-1.5rem))] overflow-visible bg-transparent p-0 text-ink origin-top -translate-y-3 scale-[0.96] opacity-0 drop-shadow-2xl transition-[opacity,translate,scale,display,overlay] transition-discrete duration-400 ease-spring backdrop:bg-black/25 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-300 open:translate-y-0 open:scale-100 open:opacity-100 open:backdrop:opacity-100 starting:open:-translate-y-3 starting:open:scale-[0.96] starting:open:opacity-0 starting:open:backdrop:opacity-0 motion-reduce:transition-none sm:mt-[10vh]"
      >
        <label className="flex h-14 items-center gap-3 rounded-full bg-background px-5">
          <Image aria-hidden src="/icons/search-ink.svg" alt="" width={18} height={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + results.length) % Math.max(results.length, 1));
              } else if (e.key === "Enter" && results[active]) go(results[active].slug);
            }}
            placeholder="Search components"
            aria-label="Search components"
            className="w-full bg-transparent text-base outline-none placeholder:text-hint"
          />
        </label>

        <Squircle asChild cornerRadius={24}>
          <div className="mt-2.5 max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain bg-background p-5 sm:max-h-[70vh]">
            <p className={LABEL}>Categories</p>
            <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => filter(category === name ? undefined : name)}
                  className="group flex h-9 shrink-0 items-center gap-2 rounded-full bg-tint px-4 text-sm font-medium transition-colors focus-ring aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {name}
                  <span className="font-normal text-hint group-aria-pressed:text-white/70">{items.filter((item) => item.category === name).length}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className={LABEL}>{filtering ? "Results" : "Latest"}</p>
              {filtering && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    filter(undefined);
                  }}
                  className="rounded-sm text-sm text-ink-muted hover:text-ink focus-ring"
                >
                  Clear
                </button>
              )}
            </div>

            <ul role="listbox" aria-label={filtering ? "Results" : "Latest components"} className="mt-3 grid grid-cols-3 gap-x-2 gap-y-3 sm:gap-x-3 sm:gap-y-4">
              {results.map((item, i) => (
                <li key={item.slug} role="option" aria-selected={i === active}>
                  <button type="button" onClick={() => go(item.slug)} onMouseEnter={() => setActive(i)} className="group flex w-full flex-col gap-1.5 rounded-[12px] text-left focus-ring sm:gap-2">
                    <Squircle asChild cornerRadius={12}>
                      <span className="relative block aspect-square w-full overflow-hidden bg-wash">
                        <Image src={thumbnailPath(item.slug)} alt="" fill unoptimized className="scale-[1.3] object-contain transition-transform duration-300 group-hover:scale-[1.38] motion-reduce:transition-none" />
                      </span>
                    </Squircle>
                    <span className={`truncate text-xs sm:text-sm ${i === active ? "text-ink" : "text-ink-muted"}`}>{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            {results.length === 0 && <p className="py-6 text-center text-sm text-ink-muted">No components match your search.</p>}
          </div>
        </Squircle>
      </dialog>
    </>
  );
}
