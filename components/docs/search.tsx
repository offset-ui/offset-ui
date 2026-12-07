"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { NavItem } from "@/lib/registry";
import { componentPath } from "@/lib/routes";

export function Search({ items, className, children }: { items: NavItem[]; className: string; children: ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const needle = query.trim().toLowerCase();
  const results = items
    .filter((item) => `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(needle))
    .sort((a, b) => Number(!a.name.toLowerCase().includes(needle)) - Number(!b.name.toLowerCase().includes(needle)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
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

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label="Search components"
        className={className}
      >
        {children}
      </button>

      <dialog
        ref={dialog}
        aria-label="Search components"
        onClose={() => {
          setQuery("");
          setActive(0);
        }}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto mt-[12vh] w-[min(560px,calc(100%-2rem))] bg-transparent p-0 text-foreground drop-shadow-2xl backdrop:bg-black/30 backdrop:backdrop-blur-sm"
      >
        <div className="continuous-ring p-px [--fill:var(--background)] [--r:16px] [--ring:rgb(0_0_0/0.08)]">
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
            placeholder="Search components…"
            aria-label="Search components"
            className="w-full border-b border-black/[.08] bg-transparent px-4 py-3.5 text-base outline-none placeholder:text-stone-400"
          />
          <ul role="listbox" className="max-h-80 overflow-y-auto p-2">
            {results.map((item, i) => (
              <li key={item.slug} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onClick={() => go(item.slug)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center justify-between gap-4 continuous px-3 py-2.5 text-left text-sm [--r:var(--radius-control)] ${i === active ? "bg-black/[.06]" : ""}`}
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs text-stone-500">{item.category}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-stone-500">No components match &ldquo;{query}&rdquo;.</li>}
          </ul>
        </div>
      </dialog>
    </>
  );
}
