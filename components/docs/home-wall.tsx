"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { NavItem } from "@/lib/registry";
import { FilterMenu } from "./filter-menu";
import { HomeCard } from "./home-card";

const ROW = 4;
const GAP = 12;
const DEFAULT_HEIGHT = 380;
const HEIGHTS: Record<string, number> = {
  "knit-image-preview": 420,
  "hanging-profile-cards": 300,
  checklist: 300,
  "grab-toggle": 340,
  "share-panel": 300,
  "dynamic-metrics-chart": 460,
  "imposter-captcha": 500,
};
const FEATURED = ["hanging-profile-cards", "imposter-captcha", "isometric-keyboard", "memory-camera"];
const rank = ({ slug }: NavItem) => (FEATURED.includes(slug) ? FEATURED.indexOf(slug) : FEATURED.length);
const SORTS: Record<string, (items: NavItem[]) => NavItem[]> = {
  Featured: (items) => items.toSorted((a, b) => rank(a) - rank(b)),
  Newest: (items) => items,
  Oldest: (items) => items.toReversed(),
  "A–Z": (items) => items.toSorted((a, b) => a.name.localeCompare(b.name)),
};

const COLUMNS = 3;
const TAIL = 6;
const MAX_STRETCH = 80;

function layout(list: NavItem[]) {
  const spans = list.map(({ slug }) => ((HEIGHTS[slug] ?? DEFAULT_HEIGHT) + GAP) / ROW);
  const head = Math.max(0, list.length - TAIL);
  const tail = list.length - head;
  const columns = new Array<number>(list.length);
  const base = new Array<number>(COLUMNS).fill(0);
  for (let i = 0; i < head; i++) {
    columns[i] = base.indexOf(Math.min(...base));
    base[columns[i]] += spans[i];
  }

  let best = { spread: Infinity, code: 0 };
  for (let code = 0; code < COLUMNS ** tail; code++) {
    const heights = [...base];
    for (let t = 0, rest = code; t < tail; t++, rest = Math.floor(rest / COLUMNS)) heights[rest % COLUMNS] += spans[head + t];
    const used = heights.filter((height) => height > 0);
    if (used.length < Math.min(list.length, COLUMNS)) continue;
    const spread = Math.max(...used) - Math.min(...used);
    if (spread < best.spread) best = { spread, code };
  }
  for (let t = 0, rest = best.code; t < tail; t++, rest = Math.floor(rest / COLUMNS)) columns[head + t] = rest % COLUMNS;

  const heights = new Array<number>(COLUMNS).fill(0);
  const lastIn = new Map<number, number>();
  columns.forEach((column, i) => {
    heights[column] += spans[i];
    lastIn.set(column, i);
  });
  const tallest = Math.max(...heights);
  lastIn.forEach((i, column) => {
    if (tallest - heights[column] <= MAX_STRETCH) spans[i] += tallest - heights[column];
  });

  const filled = new Array<number>(COLUMNS).fill(0);
  return list.map(({ slug }, order) => {
    const column = columns[order];
    const row = filled[column] + 1;
    filled[column] += spans[order];
    return [slug, { "--col": column + 1, "--row": row, "--span": spans[order], order } as CSSProperties] as const;
  });
}

export function HomeWall({ items, filters }: { items: NavItem[]; filters?: boolean }) {
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Newest");
  const places = new Map(layout(SORTS[sort](items.filter((item) => category === "All" || item.category === category))));

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.5, bounce: 0 }}>
      {filters && (
        <div className="relative z-10 -mt-[59px] mb-[7px] flex gap-2.5">
          <FilterMenu label="Category" value={category} options={["All", ...new Set(items.map((item) => item.category))]} onChange={setCategory} />
          <FilterMenu label="Sort" value={sort} options={Object.keys(SORTS)} onChange={setSort} />
        </div>
      )}
      <ul className="relative -mb-3 grid auto-rows-[4px] gap-x-3 [reading-flow:grid-rows] md:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {items
            .filter((item) => places.has(item.slug))
            .map((item) => (
              <motion.li
                key={item.slug}
                layout="position"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                style={places.get(item.slug)}
                className="pb-3 [grid-row:span_var(--span)] md:[grid-column-start:var(--col)] md:[grid-row:var(--row)/span_var(--span)]"
              >
                <HomeCard slug={item.slug} name={item.name} />
              </motion.li>
            ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}
