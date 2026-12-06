import type { CSSProperties } from "react";
import { COMPONENTS } from "@/lib/registry";
import { WallCard } from "./wall-card";

const ROW_SPANS = [4, 5, 5, 4, 5, 5, 4, 6, 6, 4];

export function ComponentWall() {
  return (
    <ul className="grid auto-rows-[88px] grid-flow-dense gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {COMPONENTS.map((c, i) => (
        <li
          key={c.slug}
          style={{ "--rows": ROW_SPANS[i % ROW_SPANS.length], "--col2": (i % 2) + 1, "--col3": (i % 3) + 1 } as CSSProperties}
          className="row-span-4 sm:[grid-column-start:var(--col2)] sm:[grid-row:span_var(--rows)] lg:[grid-column-start:var(--col3)]"
        >
          <WallCard slug={c.slug} name={c.name} priority={i < 3} />
        </li>
      ))}
    </ul>
  );
}
