import type { CSSProperties } from "react";

const STEP = 0.045;

// Sets a reveal's start, in seconds. The class itself lives in globals.css.
export const after = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

// A line of text whose words rise into place one after another. `from` is where this run starts, so a title made of
// several runs (plain, then italic) reads as one sweep.
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, i, words) => (
    <span key={i}>
      <span className="reveal inline-block" style={after(from + i * STEP)}>
        {word}
      </span>
      {i < words.length - 1 && " "}
    </span>
  ));
}
