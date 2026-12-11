"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Squircle } from "@squircle-js/react";
import type { NavItem } from "@/lib/registry";
import { componentPath } from "@/lib/routes";

export function Search({ items, className, pill, children }: { items: NavItem[]; className: string; pill?: boolean; children: ReactNode }) {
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

  const trigger = (
    <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Search components" className={className}>
      {children}
    </button>
  );

  return (
    <>
      {pill ? trigger : <Squircle asChild cornerRadius={8}>{trigger}</Squircle>}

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
        <Squircle asChild cornerRadius={16}>
          <div className="bg-black/[.08] p-px">
            <Squircle asChild cornerRadius={15}>
              <div className="bg-background">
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
                      <Squircle asChild cornerRadius={8}>
                        <button
                          type="button"
                          onClick={() => go(item.slug)}
                          onMouseEnter={() => setActive(i)}
                          className={`flex w-full items-center justify-between gap-4 px-3 py-2.5 text-left text-sm ${i === active ? "bg-black/[.06]" : ""}`}
                        >
                          <span className="font-medium">{item.name}</span>
                          <span className="text-xs text-stone-500">{item.category}</span>
                        </button>
                      </Squircle>
                    </li>
                  ))}
                  {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-stone-500">No components match &ldquo;{query}&rdquo;.</li>}
                </ul>
              </div>
            </Squircle>
          </div>
        </Squircle>
      </dialog>
    </>
  );
}
