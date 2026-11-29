// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Offset UI. Keep this notice with any copy of this file.
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type KnitStatus = "idle" | "generating" | "completed" | "error";

export type KnitImagePreviewColors = { yarn: string; linen: string };

export type KnitImagePreviewProps = {
  status?: KnitStatus;
  progress?: number;
  image?: string;
  alt?: string;
  prompt?: string;
  showStatus?: boolean;
  colors?: Partial<KnitImagePreviewColors>;
  aspectRatio?: number | string;
  className?: string;
  onRetry?: () => void;
};

type Grid = { width: number; height: number; cell: number; cols: number; rows: number; needle: number };

const COLORS: KnitImagePreviewColors = { yarn: "#c4342a", linen: "#f1e9d8" };
const CELL = 6;
const BEAT_MS = 900;
const ENTER_MS = 700;
const CROSS_MS = 400;
const HOLD_MS = 200;
const EXIT_MS = 500;
const WASH_MS = 900;
const ADMIRE_MS = 300;
const SHARPEN_MS = 700;
const UNRAVEL_MS = 900;
const TIGHTEN_STEPS = 14;
const UNKNOWN_CAP = 0.9;
const PATIENCE_MS = 14000;
const SLACK_MS = 400;
const EASE_MS = 250;
const SPRING = 3.4;
const FINISH_SPRING = 7;
const QUICKEST_TEMPO = 2.6;
const LOOPS = 7;
const STEEL = [
  [0, "#141418"],
  [0.3, "#a2a2ae"],
  [0.55, "#45454e"],
  [1, "#0e0e11"],
] as const;
const PLIES = [
  { color: "#000", alpha: 0.18, weight: 1, shift: 0.7, dash: 0 },
  { color: "", alpha: 1, weight: 1.05, shift: 0, dash: 0 },
  { color: "#fff", alpha: 0.34, weight: 0.32, shift: -0.45, dash: 0.3 },
];
const BALL_WINDS = "M-.96-.14C-.42-.5.3-.3.72.68M-.8-.58C-.2-.82.58-.42.94.3M-.97.2C-.5-.02.08.26.34.93M-.52-.84C.1-.9.7-.56.97-.06M-.82.54C-.5.38-.16.52-.02.98M.1-.98C-.2-.5-.28-.16-.22.1M.5-.84C.22-.54.14-.34.14-.18";
const LINEN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">${["0.55 0.045", "0.045 0.55"]
    .map((frequency, i) => `<filter id="f${i}"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="2" seed="${i + 3}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .6 -.22"/></filter><rect width="180" height="180" filter="url(#f${i})"/>`)
    .join("")}</svg>`,
)}")`;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const wrap = (value: number, size: number) => ((value % size) + size) % size;

const band = (art: string[], gap: number, inverse = false) =>
  [...art].reverse().map((line) => {
    const padded = line + ".".repeat(gap);
    return inverse ? padded.replace(/[#.]/g, (mark) => (mark === "#" ? "." : "#")) : padded;
  });
const petal = (x: number, y: number) =>
  [0, 5].some((offset) => {
    const [a, b] = [Math.abs(wrap(x - offset + 5, 10) - 5), Math.abs(wrap(y - offset + 5, 10) - 5)];
    return a <= 2 && b <= 2 && a + b <= 3 && a + b > 0;
  });
const ZIGZAG = ["...##...", "..####..", ".##..##.", "##....##"];
const SNOWFLAKE = [".....#.....", "..#..#..#..", "...#.#.#...", ".#..###..#.", "..#..#..#..", "###########", "..#..#..#..", ".#..###..#.", "...#.#.#...", "..#..#..#..", ".....#....."];
const PINE = [".....#.....", "....###....", "...#####...", "....###....", "...#####...", "..#######..", "...#####...", "..#######..", ".#########.", ".....#.....", "....###...."];
const REINDEER = [
  "...............",
  ".........#..#..",
  ".........##.#.#",
  "..........####.",
  "...........#...",
  "..........####.",
  "..........#####",
  ".##########....",
  "###########....",
  ".#########.....",
  ".#########.....",
  ".##....###.....",
  ".#.#...#.#.....",
  ".#..#..#..#....",
  "...............",
];
const LATTICE = Array.from({ length: 15 }, (_, y) => Array.from({ length: 10 }, (_, x) => (petal(x, y) ? "." : "#")).join(""));
const SOLID = [".", "#", "."];
const DASHED = [".", "##..", "."];
const PATTERN = [...band(ZIGZAG, 0), ...SOLID, ...band(SNOWFLAKE, 3), ...DASHED, ...band(PINE, 1), ...SOLID, ...band(REINDEER, 3, true), ...DASHED, ...band(LATTICE, 0), ...SOLID];

const stitchPoint = ({ cell, height }: Grid, col: number, row: number) => ({ x: (col + 0.5) * cell, y: height - (row + 0.5) * cell + Math.sin(col * 0.45) * cell * 0.18 });
const stitchAt = (grid: Grid, index: number) => {
  const row = Math.floor(index / grid.cols);
  const col = row % 2 ? grid.cols - 1 - (index % grid.cols) : index % grid.cols;
  return { row, col, ...stitchPoint(grid, col, row) };
};

const thread = (context: CanvasRenderingContext2D, x: number, y: number, arm: number, rise: number, yarn: string, width: number) => {
  for (const { color, alpha, weight, shift, dash } of PLIES) {
    context.globalAlpha = alpha;
    context.strokeStyle = color || yarn;
    context.lineWidth = width * weight;
    context.setLineDash(dash ? [width * dash * 4, width * dash * 3] : []);
    context.beginPath();
    context.moveTo(x - arm + shift, y - rise + shift);
    context.lineTo(x + arm + shift, y + rise + shift);
    context.stroke();
  }
};

const drawLeg = (context: CanvasRenderingContext2D, grid: Grid, leg: number, yarn: string) => {
  const { row, col, x, y } = stitchAt(grid, leg >> 1);
  const line = PATTERN[row % PATTERN.length];
  if (line[wrap(col - (grid.cols >> 1) + (line.length >> 1), line.length)] !== "#") return;
  const noise = Math.abs(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1;
  const arm = grid.cell * (0.45 + noise * 0.05);
  thread(context, x + (noise - 0.5) * 0.7, y + (0.5 - noise) * 0.5, arm, leg % 2 ? arm : -arm, yarn, grid.cell * (0.25 + noise * 0.05));
};

const paintStitch = (context: CanvasRenderingContext2D, grid: Grid, index: number, pixels: Uint8ClampedArray, stitched: boolean) => {
  const { row, col, x, y } = stitchAt(grid, index);
  const { cell, cols, rows } = grid;
  const at = ((rows - 1 - row) * cols + col) * 4;
  if (pixels[at + 3] < 128) return context.clearRect(x - cell / 2, y - cell / 2, cell, cell);
  const color = `rgb(${pixels[at]} ${pixels[at + 1]} ${pixels[at + 2]})`;
  context.globalAlpha = stitched ? 0.66 : 0.14;
  context.fillStyle = color;
  context.fillRect(x - cell / 2, y - cell / 2, cell + 0.6, cell + 0.6);
  if (!stitched) return;
  thread(context, x, y, cell * 0.42, cell * 0.42, color, cell * 0.27);
  thread(context, x, y, cell * 0.42, -cell * 0.42, color, cell * 0.27);
};

const sample = (source: HTMLImageElement, { width, height, cell, cols, rows }: Grid) => {
  const context = Object.assign(document.createElement("canvas"), { width: cols, height: rows }).getContext("2d", { willReadFrequently: true })!;
  const cover = Math.max(width / source.naturalWidth, height / source.naturalHeight);
  const [w, h] = [source.naturalWidth * cover, source.naturalHeight * cover];
  context.drawImage(source, (width - w) / 2 / cell, ((height - h) / 2 - (height - rows * cell)) / cell, w / cell, h / cell);
  return context.getImageData(0, 0, cols, rows).data;
};

export function KnitImagePreview({ status = "idle", progress, image, alt = "Generated image", prompt, showStatus = true, colors = {}, aspectRatio = 1, className, onRetry }: KnitImagePreviewProps) {
  const { yarn, linen } = { ...COLORS, ...colors };
  const mountedComplete = status === "completed" && !!image;
  const [revealed, setRevealed] = useState(mountedComplete);
  const [failed, setFailed] = useState<string>();
  if (revealed && status !== "completed") setRevealed(false);
  if (failed && status === "generating") setFailed(undefined);
  const phase: KnitStatus = failed && failed === image ? "error" : status;
  const shown = revealed && phase === "completed" && !!image;
  const percent = Number.isFinite(progress) ? Math.round(clamp(progress! / 100) * 100) : undefined;
  const step = percent ?? 50;
  const stage = {
    idle: "",
    generating: step < 10 ? "Casting on" : step < 90 ? "Knitting" : "Finishing",
    completed: shown ? "Image ready" : "Stitching your picture",
    error: "Couldn’t generate the image",
  }[phase];

  const steel = useId();
  const knob = useId();
  const root = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const fabric = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tools = useRef<SVGSVGElement>(null);
  const ball = useRef<SVGGElement>(null);
  const feed = useRef<SVGPathElement>(null);
  const needles = useRef<(SVGGElement | null)[]>([]);
  const threads = useRef<(SVGPathElement | null)[]>([]);
  const swatch = useRef<HTMLImageElement | null | undefined>(undefined);
  const latest = useRef({ phase, progress, image });
  const start = status === "generating" ? (percent ?? 0) / 100 : 0;
  const motion = useRef({ phase: status, image, fill: start, goal: start, eased: start, speed: 0, tempo: 1, waited: 0, beat: 0, enter: status === "generating" && !start ? 0 : 1, slack: 0, finish: 0, done: mountedComplete });
  const wake = useRef(() => {});

  useEffect(() => {
    swatch.current = undefined;
    if (!image || shown) return;
    const probe = new Image();
    const settle = (source: HTMLImageElement | null) => {
      swatch.current = source;
      wake.current();
    };
    probe.crossOrigin = "anonymous";
    probe.onload = () => settle(probe.naturalWidth ? probe : null);
    probe.onerror = () => settle(null);
    probe.src = image;
    return () => {
      probe.onload = probe.onerror = null;
    };
  }, [image, shown]);

  useEffect(() => {
    const host = root.current!;
    const context = canvas.current!.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = motion.current;
    let grid: Grid = { width: 0, height: 0, cell: CELL, cols: 1, rows: 1, needle: 0 };
    let pixels: Uint8ClampedArray | undefined;
    let drawn = 0;
    let washed = 0;
    let tightened = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    const revealTime = () => (!still && swatch.current ? WASH_MS + ADMIRE_MS + SHARPEN_MS : UNRAVEL_MS);

    const advance = (elapsed: number) => {
      const { phase, progress, image } = latest.current;
      if (phase !== state.phase) {
        if (phase === "generating" || phase === "idle") Object.assign(state, { fill: 0, goal: 0, eased: 0, speed: 0, tempo: 1, waited: 0, finish: 0, enter: phase === "idle" ? 1 : 0, done: false });
        state.phase = phase;
      }
      if (image !== state.image) {
        if (state.finish && !state.done) {
          state.finish = 0;
          drawn = Infinity;
        }
        state.image = image;
      }
      const settled = phase === "completed" && picture.current?.complete ? picture.current : null;
      if (settled && !settled.naturalWidth) setFailed(settled.getAttribute("src")!);
      const ready = !!settled?.naturalWidth && (still || swatch.current !== undefined);
      if (phase === "generating" || phase === "completed") {
        state.waited += elapsed;
        const known = phase === "generating" && Number.isFinite(progress);
        const estimate = known ? clamp(progress! / 100) : Math.max(state.goal, UNKNOWN_CAP * (1 - Math.exp(-state.waited / PATIENCE_MS)));
        state.goal = ready ? 1 : estimate;
      } else state.goal = state.eased = state.fill;
      const seconds = elapsed / 1000;
      const spring = ready ? FINISH_SPRING : SPRING;
      state.eased = ready ? state.goal : state.eased + (state.goal - state.eased) * (1 - Math.exp(-elapsed / EASE_MS));
      state.speed += (spring * spring * (state.eased - state.fill) - 2 * spring * state.speed) * seconds;
      state.fill = clamp(state.fill + state.speed * seconds);
      if (still || (Math.abs(state.goal - state.fill) < 0.002 && Math.abs(state.speed) < 0.02)) Object.assign(state, { fill: state.goal, eased: state.goal, speed: 0 });
      state.tempo += (Math.min(QUICKEST_TEMPO, 1 + Math.abs(state.speed) * 4) - state.tempo) * (1 - Math.exp(-elapsed / EASE_MS));
      state.enter = still ? 1 : Math.min(1, state.enter + elapsed / ENTER_MS);
      if (!still && (phase === "generating" || (phase === "completed" && state.finish < CROSS_MS))) state.beat += (elapsed / BEAT_MS) * Math.PI * 2 * state.tempo;
      state.slack = phase === "error" ? Math.min(1, state.slack + elapsed / SLACK_MS) : 0;
      if (ready && !state.done && state.fill >= 1) {
        state.finish += elapsed;
        if (state.finish >= CROSS_MS + HOLD_MS + revealTime()) {
          state.done = true;
          setRevealed(true);
        }
      }
      return phase === "generating" || (phase === "completed" && !state.done) || (phase === "error" && state.slack < 1);
    };

    const drawFabric = () => {
      const { width, height, cell, cols, rows } = grid;
      const legs = still ? Math.floor(state.fill * rows) * cols * 2 : Math.floor(state.fill * rows * cols * 2);
      if (legs < drawn) {
        const kept = washed ? 0 : Math.max(0, Math.floor(legs / (cols * 2)) - 1);
        context.save();
        context.beginPath();
        context.rect(0, 0, width, height - kept * cell);
        context.clip();
        context.clearRect(0, 0, width, height);
        for (let leg = Math.max(0, kept - 2) * cols * 2; leg < legs; leg++) drawLeg(context, grid, leg, yarn);
        context.restore();
        drawn = legs;
        washed = tightened = 0;
        pixels = undefined;
      }
      for (; drawn < legs; drawn++) drawLeg(context, grid, drawn, yarn);

      const since = state.finish - CROSS_MS - HOLD_MS;
      if (since > 0 && !still && swatch.current && !pixels) {
        try {
          pixels = sample(swatch.current, grid);
        } catch {
          swatch.current = null;
        }
      }
      let fade = smooth(clamp(since / UNRAVEL_MS));
      let clip = "";
      if (pixels) {
        const sharpen = clamp((since - WASH_MS - ADMIRE_MS) / SHARPEN_MS);
        for (; washed < Math.floor(clamp(since / WASH_MS) * rows * cols); washed++) paintStitch(context, grid, washed, pixels, true);
        for (; tightened < Math.ceil(sharpen * TIGHTEN_STEPS); tightened++) for (let index = 0; index < rows * cols; index++) paintStitch(context, grid, index, pixels, false);
        fade = smooth(clamp((sharpen - 0.35) / 0.65));
      } else if (!still) clip = `inset(${fade * 100}% 0 0 0)`;
      fabric.current!.style.clipPath = clip;
      fabric.current!.style.opacity = String(pixels || still ? 1 - fade : 1 - clamp((fade - 0.65) / 0.35));
    };

    const drawTools = () => {
      const { width, height, cell, needle } = grid;
      const leave = smooth(clamp((state.finish - CROSS_MS) / EXIT_MS));
      const away = 1 - smooth(state.enter) + leave;
      tools.current!.style.opacity = String(state.enter * (1 - leave));
      const wave = Math.sin(state.beat);
      const passed = wrap(state.beat / (Math.PI * 2), 1);
      const crossX = width / 2 + Math.sin(state.beat * 0.23) * width * 0.07;
      const crossY = Math.min(height - needle * 0.26, Math.max(18, height * (1 - state.fill) - 20)) + Math.sin(state.beat * 2) * 1.5;
      const small = width < 200;
      const loopCount = small ? 4 : LOOPS;
      const ballSize = Math.min(18, width * 0.05);
      const [ballX, ballY] = [width - ballSize - 10, ballSize + 10];
      ball.current!.style.display = small ? "none" : "";
      ball.current!.setAttribute("transform", `translate(${ballX} ${ballY}) scale(${ballSize * (1 - state.fill * 0.35)}) rotate(${state.beat * 9})`);
      [1, -1].forEach((side, i) => {
        const tilt = ((14 + wave * 4) * Math.PI) / 180;
        const [dx, dy] = [side * Math.cos(tilt), -Math.sin(tilt)];
        const overlap = needle * (0.18 + 0.08 * Math.sin(state.beat + i * 0.6));
        const reach = needle - overlap;
        const knobX = crossX - dx * reach - side * away * width * 0.35;
        const knobY = crossY - dy * reach;
        needles.current[i]!.setAttribute("transform", `translate(${knobX} ${knobY}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}) scale(1 ${side})`);
        const from = needle * 0.34;
        const gap = (reach * 0.92 - from) / loopCount;
        const [entering, leaving] = side > 0 ? [0, loopCount - 1] : [loopCount - 1, 0];
        Array.from(needles.current[i]!.children)
          .slice(2)
          .forEach((loop, k) => {
            const alpha = k >= loopCount ? 0 : k === entering ? passed : k === leaving ? 1 - passed : 1;
            loop.setAttribute("transform", `translate(${from + (k + (side > 0 ? passed : 1 - passed)) * gap} 0)`);
            loop.setAttribute("opacity", String(alpha));
          });
        const [tieX, tieY] = [knobX + dx * (needle - overlap / 2), knobY + dy * (needle - overlap / 2)];
        const [endX, endY] = [crossX + side * cell * 2, height * (1 - state.fill)];
        threads.current[i]!.setAttribute("d", `M${tieX} ${tieY}Q${(tieX + endX) / 2 - side * (11 + wave * 5)} ${Math.max(tieY, endY) + 6 + state.slack * 28} ${endX} ${endY}`);
        if (side < 0) feed.current!.setAttribute("d", small ? "" : `M${ballX - ballSize * 0.7} ${ballY + ballSize * 0.5}C${ballX - ballSize * 3} ${ballY + ballSize * (3.5 + state.slack * 2)} ${tieX + needle * 0.35} ${tieY - 26 - wave * 5} ${tieX} ${tieY}`);
      });
    };

    const draw = () => {
      if (!grid.width) return;
      drawFabric();
      drawTools();
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = host;
      if (!width || !height) return;
      const cols = Math.ceil(width / CELL);
      const cell = width / cols;
      grid = { width, height, cell, cols, rows: Math.ceil(height / cell), needle: Math.min(280, width * 0.48, height * 0.8) };
      const density = Math.min(3, devicePixelRatio);
      canvas.current!.width = width * density;
      canvas.current!.height = height * density;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.lineCap = "round";
      drawn = washed = tightened = 0;
      pixels = undefined;
      const radius = Math.max(1.6, grid.needle * 0.016);
      const neck = grid.needle - radius * 7;
      const [half, drop] = [radius * 1.5, radius * 5];
      for (const element of needles.current) {
        const [shaft, end, ...loops] = element!.children;
        shaft.setAttribute("d", `M0 ${-radius}H${neck}Q${grid.needle - radius * 2} ${-radius * 0.6} ${grid.needle} 0Q${grid.needle - radius * 2} ${radius * 0.6} ${neck} ${radius}H0Z`);
        end.setAttribute("r", String(radius * 2.2));
        for (const loop of loops) {
          loop.setAttribute("d", `M${-half} ${-radius * 1.1}C${-half * 2} ${drop} ${half * 2} ${drop} ${half} ${-radius * 1.1}`);
          loop.setAttribute("stroke-width", String(radius * 0.95));
        }
      }
      draw();
    };

    const frame = (now: number) => {
      const elapsed = Math.min(now - last, 50);
      last = now;
      const busy = advance(elapsed);
      draw();
      raf = busy ? requestAnimationFrame(frame) : 0;
    };
    wake.current = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) return wake.current();
      cancelAnimationFrame(raf);
      raf = 0;
    });
    sight.observe(host);
    wake.current();

    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      sight.disconnect();
      wake.current = () => {};
    };
  }, [yarn]);

  useEffect(() => {
    latest.current = { phase, progress, image };
    wake.current();
  });

  return (
    <div className={cn("relative w-full", className)}>
      <div ref={root} className="relative w-full overflow-hidden rounded-2xl" style={{ aspectRatio, background: linen }}>
        {image && <img key={status} ref={picture} src={image} decoding="async" alt={shown ? alt : ""} onError={() => setFailed(image)} className="absolute inset-0 size-full object-cover" />}
        <div ref={fabric} hidden={shown} className={cn("absolute inset-0 transition-[filter] duration-500", phase === "error" && "brightness-95 saturate-50")} style={{ background: `${LINEN}, ${linen}` }}>
          <canvas ref={canvas} aria-hidden className="block size-full" />
        </div>
        <svg ref={tools} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", shown && "hidden")}>
          <linearGradient id={steel} x2="0" y2="1">
            {STEEL.map(([offset, color]) => (
              <stop key={offset} offset={offset} stopColor={color} />
            ))}
          </linearGradient>
          <radialGradient id={knob} cx="0.35" cy="0.3" r="0.75">
            <stop stopColor="#b4b4c0" />
            <stop offset="0.45" stopColor="#34343b" />
            <stop offset="1" stopColor="#0e0e11" />
          </radialGradient>
          <path ref={feed} fill="none" stroke={yarn} strokeWidth="1.4" strokeLinecap="round" />
          <g ref={ball} fill="none" strokeLinecap="round">
            <circle r="1" fill={yarn} />
            <path d={BALL_WINDS} stroke="#000" strokeOpacity="0.3" strokeWidth="0.09" />
            <path d="M-.62-.44A.76.76 0 0 1 .12-.76" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.16" />
          </g>
          {[0, 1].map((i) => (
            <path
              key={i}
              ref={(element) => {
                threads.current[i] = element;
              }}
              fill="none"
              stroke={yarn}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
          {[0, 1].map((i) => (
            <g
              key={i}
              ref={(element) => {
                needles.current[i] = element;
              }}
              style={{ filter: "drop-shadow(0 3px 2px rgba(60,40,20,0.28))" }}
            >
              <path fill={`url(#${steel})`} />
              <circle fill={`url(#${knob})`} />
              {Array.from({ length: LOOPS }, (_, k) => (
                <path key={k} fill="none" stroke={yarn} strokeLinecap="round" />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <div className={showStatus ? cn("mt-3 flex min-h-10 items-start justify-between gap-3 transition-opacity duration-700", shown && "opacity-0") : phase === "error" ? "absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-xl bg-white py-2 pl-3 pr-2 shadow-sm" : "sr-only"}>
        <div className="min-w-0">
          <p className="flex items-baseline gap-2 text-sm font-medium text-neutral-900">
            <span role="status">{stage}</span>
            {phase === "generating" && percent !== undefined && (
              <span aria-hidden className="text-xs font-normal tabular-nums text-neutral-500">
                {percent}%
              </span>
            )}
          </p>
          {showStatus && prompt && <p className="truncate text-xs text-neutral-500">{prompt}</p>}
        </div>
        {phase === "error" && onRetry && (
          <button type="button" onClick={onRetry} className="shrink-0 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white outline-offset-2 focus-visible:outline-2">
            Try again
          </button>
        )}
      </div>
      {phase === "generating" && <div role="progressbar" aria-label="Image generation" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="sr-only" />}
    </div>
  );
}
