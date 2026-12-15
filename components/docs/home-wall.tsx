"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { NavItem } from "@/lib/registry";
import { layout, type Place } from "./bento";
import { FilterMenu } from "./filter-menu";
import { HomeCard } from "./home-card";

// Each card sits where the bento layout puts it: two columns from md, four from lg, one on a phone.
const PLACED = "md:[grid-area:var(--r2)/var(--c2)/span_var(--h2)/span_var(--w2)] lg:[grid-area:var(--r4)/var(--c4)/span_var(--h4)/span_var(--w4)]";
const cell = (place: Place, key: "2" | "4") => ({ [`--c${key}`]: place.column, [`--r${key}`]: place.row, [`--w${key}`]: place.columns, [`--h${key}`]: place.rows });
const FEATURED = ["hanging-profile-cards", "imposter-captcha", "isometric-keyboard", "memory-camera"];
const rank = ({ slug }: NavItem) => (FEATURED.includes(slug) ? FEATURED.indexOf(slug) : FEATURED.length);
const SORTS: Record<string, (items: NavItem[]) => NavItem[]> = {
  Featured: (items) => items.toSorted((a, b) => rank(a) - rank(b)),
  Newest: (items) => items,
  Oldest: (items) => items.toReversed(),
  "A–Z": (items) => items.toSorted((a, b) => a.name.localeCompare(b.name)),
};

export function HomeWall({ items, filters }: { items: NavItem[]; filters?: boolean }) {
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Newest");
  const shown = SORTS[sort](items.filter((item) => category === "All" || item.category === category));
  const slugs = shown.map((item) => item.slug);
  const places = { two: layout(slugs, 2), four: layout(slugs, 4) };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.5, bounce: 0 }}>
      {filters && (
        <div className="relative z-10 -mt-[59px] mb-[7px] flex gap-2.5">
          <FilterMenu label="Category" value={category} options={["All", ...new Set(items.map((item) => item.category))]} onChange={setCategory} />
          <FilterMenu label="Sort" value={sort} options={Object.keys(SORTS)} onChange={setSort} />
        </div>
      )}
      <ul className="grid w-full grid-flow-dense auto-rows-[380px] grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((item, i) => (
            <motion.li key={item.slug} layout="position" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} style={{ ...cell(places.two[i], "2"), ...cell(places.four[i], "4") } as CSSProperties} className={PLACED}>
              <HomeCard slug={item.slug} name={item.name} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </MotionConfig>
  );
}
