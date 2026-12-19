// Bento sizes. Each component lists the card shapes (columns x rows) its demo fits in, most natural first; the layout
// picks one per card so that the grid has no gaps and every column ends level.
type Span = readonly [columns: number, rows: number];
export type Place = { column: number; row: number; columns: number; rows: number };

const SIZES: Record<string, Span[]> = {
  "music-orbit": [[2, 2], [2, 1], [4, 2]],
  "knit-image-preview": [[1, 1], [1, 2], [2, 2]],
  "hanging-profile-cards": [[2, 1], [2, 2], [4, 1]],
  "memory-camera": [[2, 1], [3, 1], [2, 2], [4, 1]],
  checklist: [[1, 1], [2, 1], [1, 2], [2, 2]],
  "grab-toggle": [[1, 1], [2, 1], [1, 2], [2, 2]],
  "isometric-keyboard": [[1, 1], [2, 1], [1, 2], [2, 2]],
  "share-panel": [[1, 1], [1, 2], [2, 2]],
  "dynamic-metrics-chart": [[1, 1], [1, 2], [2, 1], [2, 2]],
  "proximity-scroll-indicator": [[1, 1], [2, 1], [1, 2], [2, 2]],
  "imposter-captcha": [[1, 2], [1, 1], [2, 2]],
};
const ANY: Span[] = [[1, 1], [2, 1], [1, 2], [2, 2]];
const NODE_LIMIT = 50000;

type Result = { places: Place[]; ragged: number; preference: number };

/** Places the cards (in order) on a grid of `columns` columns: no holes, an even bottom edge where one exists. */
export function layout(slugs: string[], columns: number): Place[] {
  return search(slugs, columns, true) ?? search(slugs, columns, false) ?? slugs.map((_, i) => ({ column: 1, row: i + 1, columns: 1, rows: 1 }));
}

function search(slugs: string[], columns: number, gapFree: boolean): Place[] | undefined {
  const options = slugs.map((slug) => {
    // Full-width cards come last: they are what a lone card, or the last one standing, falls back to.
    const spans = [...(SIZES[slug] ?? ANY), [columns, 1] as const, [columns, 2] as const].map(([wide, tall]) => [Math.min(wide, columns), tall] as const);
    return spans.filter(([wide, tall], i) => spans.findIndex(([w, t]) => w === wide && t === tall) === i);
  });
  const heights = Array<number>(columns).fill(0);
  const places: Place[] = [];
  let best: Result | undefined;
  let visited = 0;

  const visit = (index: number, preference: number): boolean => {
    if (visited++ > NODE_LIMIT) return true;
    if (index === slugs.length) {
      const ragged = Math.max(...heights) - Math.min(...heights);
      if (!best || ragged < best.ragged || (ragged === best.ragged && preference < best.preference)) best = { places: places.map((place) => ({ ...place })), ragged, preference };
      return ragged === 0;
    }
    for (const [choice, [wide, tall]] of options[index].entries()) {
      for (let column = 0; column + wide <= columns; column++) {
        const covered = heights.slice(column, column + wide);
        const top = Math.max(...covered);
        // Only the lowest, gap-free spot counts: a card never floats above empty space.
        if ((gapFree && covered.some((height) => height !== top)) || heights.some((height, i) => i < column && height < top)) continue;
        heights.fill(top + tall, column, column + wide);
        places.push({ column: column + 1, row: top + 1, columns: wide, rows: tall });
        const done = visit(index + 1, preference + choice);
        places.pop();
        heights.fill(top, column, column + wide);
        if (done) return true;
      }
    }
    return false;
  };

  visit(0, 0);
  return best?.places;
}
