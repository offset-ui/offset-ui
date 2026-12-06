import type { CSSProperties } from "react";
import { COMPONENTS } from "@/lib/registry";
import { HomeCard } from "./home-card";

const COLUMNS = 3;
const DEFAULT_CARD = { height: 488, radius: 20 };
const CARDS: Record<string, Partial<typeof DEFAULT_CARD>> = {
  "knit-image-preview": { height: 388 },
  checklist: { height: 388 },
  "share-panel": { height: 388 },
  "imposter-captcha": { height: 388, radius: 12 },
  "dynamic-metrics-chart": { height: 588 },
  "proximity-scroll-indicator": { height: 588 },
};

export function HomeWall() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {Array.from({ length: COLUMNS }, (_, column) => (
        <ul key={column} className="flex flex-col gap-3">
          {COMPONENTS.filter((_, i) => i % COLUMNS === column).map((c) => {
            const { height, radius } = { ...DEFAULT_CARD, ...CARDS[c.slug] };
            return (
              <li key={c.slug} style={{ "--h": `${height}px`, "--r": `${radius}px` } as CSSProperties} className="h-(--h)">
                <HomeCard slug={c.slug} name={c.name} />
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
