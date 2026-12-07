"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { NavItem } from "@/lib/registry";
import { FilterMenu } from "./filter-menu";
import { HomeCard } from "./home-card";

const ROW = 4;
const GAP = 16;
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

export function HomeWall({ items }: { items: NavItem[] }) {
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Newest");
  const filled = [0, 0, 0];
  const places = new Map(
    SORTS[sort](items.filter((item) => category === "All" || item.category === category)).map((item, order) => {
      const column = filled.indexOf(Math.min(...filled));
      const span = ((HEIGHTS[item.slug] ?? DEFAULT_HEIGHT) + GAP) / ROW;
      const row = filled[column] + 1;
      filled[column] += span;
      return [item.slug, { "--col": column + 1, "--row": row, "--span": span, order } as CSSProperties];
    }),
  );

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.5, bounce: 0 }}>
      <div className="relative z-10 -mt-[58px] mb-1.5 flex gap-2.5">
        <FilterMenu label="Category" value={category} options={["All", ...new Set(items.map((item) => item.category))]} onChange={setCategory} />
        <FilterMenu label="Sort" value={sort} options={Object.keys(SORTS)} onChange={setSort} />
      </div>
      <ul className="relative -mb-4 grid auto-rows-[4px] gap-x-4 [reading-flow:grid-rows] md:grid-cols-3">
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
                className="pb-4 [grid-row:span_var(--span)] md:[grid-column-start:var(--col)] md:[grid-row:var(--row)/span_var(--span)]"
              >
                <HomeCard slug={item.slug} name={item.name} />
              </motion.li>
            ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}
