// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Offset UI. Keep this notice with any copy of this file.
"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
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
  onShare?: () => void;
};

type Grid = { width: number; height: number; cell: number; cols: number; rows: number; needle: number };

const COLORS: KnitImagePreviewColors = { yarn: "#c4342a", linen: "#f1e9d8" };
const CELL = 6;
const CARD_RADIUS = 24;
const CORNER = [
  [[0.9428, 0], [1.4142, 0], [1.7071, 0.2929]],
  [[0.2929, 0.2929], [0.2929, 0.7643], [0.2929, 1.7071]],
];
const MIN_FRAME_MS = 10;
const BEAT_MS = 650;
const ENTER_MS = 450;
const CROSS_MS = 300;
const REVEAL_MS = 700;
const REVEAL_BLUR = 12;
const PHOTO_BLUR = 8;
const UNKNOWN_CAP = 0.9;
const PATIENCE_MS = 9000;
const SNAP_MS = 900;
const EASE_MS = 180;
const SPRING = 5.5;
const FINISH_SPRING = 10;
const QUICKEST_TEMPO = 2.4;
const LOOPS = 7;
const SHARE_ICON = "M6 0V7.33M6 0 3.6 2.44M6 0 8.4 2.44M0 8.56 .37 10.07C.44 10.34 .59 10.57 .8 10.74 1.01 10.91 1.27 11 1.54 11H10.46C10.73 11 10.99 10.91 11.2 10.74 11.41 10.57 11.56 10.34 11.63 10.07L12 8.56";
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

const squircle = (width: number, height: number, radius: number) => {
  const size = Math.min(radius, width / 4, height / 4);
  const turn = ([x, y]: number[], quarter: number) => [[x, y], [-y, x], [-x, -y], [y, -x]][quarter].map((value) => value * size).join(" ");
  const corner = (quarter: number) => CORNER.map((curve) => `c${curve.map((point) => turn(point, quarter)).join(" ")}`).join("");
  return `M${2 * size} 0H${width - 2 * size}${corner(0)}V${height - 2 * size}${corner(1)}H${2 * size}${corner(2)}V${2 * size}${corner(3)}Z`;
};
const smoothFill = (color: string, radius: number): CSSProperties => {
  const [size, edge] = [radius * 6, radius * 2];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><path fill="${color}" d="${squircle(size, size, radius)}"/></svg>`;
  return { borderStyle: "solid", borderWidth: 0, borderImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${edge} fill / ${edge}px stretch` };
};
const RETRY_SHAPE = smoothFill("#1d1d1d", 8);
const PANEL_SHAPE = smoothFill("#fff", 16);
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

const drawLeg = (context: CanvasRenderingContext2D, { cell, cols, height }: Grid, leg: number, yarn: string) => {
  const row = Math.floor((leg >> 1) / cols);
  const col = row % 2 ? cols - 1 - ((leg >> 1) % cols) : (leg >> 1) % cols;
  const line = PATTERN[row % PATTERN.length];
  if (line[wrap(col - (cols >> 1) + (line.length >> 1), line.length)] !== "#") return;
  const noise = Math.abs(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1;
  const arm = cell * (0.45 + noise * 0.05);
  const rise = leg % 2 ? arm : -arm;
  const x = (col + 0.5) * cell + (noise - 0.5) * 0.7;
  const y = height - (row + 0.5) * cell + Math.sin(col * 0.45) * cell * 0.18 + (0.5 - noise) * 0.5;
  const width = cell * (0.25 + noise * 0.05);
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

export function KnitImagePreview({ status = "idle", progress, image, alt = "Generated image", prompt, showStatus = true, colors = {}, aspectRatio = 1, className, onRetry, onShare }: KnitImagePreviewProps) {
  const { yarn, linen } = { ...COLORS, ...colors };
  const mountedComplete = status === "completed" && !!image;
  const [revealed, setRevealed] = useState<false | "mounted" | "knitted">(mountedComplete && "mounted");
  const [failed, setFailed] = useState<string>();
  if (revealed && status !== "completed") setRevealed(false);
  if (failed && status === "generating") setFailed(undefined);
  const phase: KnitStatus = failed && failed === image ? "error" : status;
  const shown = !!revealed && phase === "completed" && !!image;
  const percent = Number.isFinite(progress) ? Math.round(clamp(progress! / 100) * 100) : undefined;
  const step = percent ?? 50;
  const stage = {
    idle: "",
    generating: step < 10 ? "Casting on" : step < 90 ? "Knitting" : "Finishing",
    completed: shown ? "Image is ready" : "Finishing",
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
  const latest = useRef({ phase, progress, image });
  const start = status === "generating" ? (percent ?? 0) / 100 : 0;
  const motion = useRef({ phase: status, image, fill: start, goal: start, eased: start, speed: 0, tempo: 1, waited: 0, beat: 0, enter: status === "generating" && !start ? 0 : 1, snap: 0, finish: 0, done: mountedComplete });
  const wake = useRef(() => {});

  useEffect(() => {
    const host = root.current!;
    const context = canvas.current!.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = motion.current;
    let grid: Grid = { width: 0, height: 0, cell: CELL, cols: 1, rows: 1, needle: 0 };
    let drawn = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const advance = (elapsed: number) => {
      const { phase, progress, image } = latest.current;
      if (phase !== state.phase) {
        if (phase === "generating" || phase === "idle") Object.assign(state, { fill: 0, goal: 0, eased: 0, speed: 0, tempo: 1, waited: 0, finish: 0, enter: phase === "idle" ? 1 : 0, done: false });
        state.phase = phase;
      }
      if (image !== state.image) {
        if (!state.done) state.finish = 0;
        state.image = image;
      }
      const settled = phase === "completed" && picture.current?.complete ? picture.current : null;
      if (settled && !settled.naturalWidth) setFailed(settled.getAttribute("src")!);
      const ready = !!settled?.naturalWidth;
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
      state.snap = phase === "error" ? Math.min(1, state.snap + (still ? 1 : elapsed / SNAP_MS)) : 0;
      if (ready && !state.done && state.fill >= 1) {
        state.finish += elapsed;
        if (state.finish >= CROSS_MS + REVEAL_MS) {
          state.done = true;
          setRevealed("knitted");
        }
      }
      return phase === "generating" || (phase === "completed" && !state.done) || (phase === "error" && state.snap < 1);
    };

    const drawFabric = () => {
      const { width, height, cell, cols, rows } = grid;
      const legs = still ? Math.floor(state.fill * rows) * cols * 2 : Math.floor(state.fill * rows * cols * 2);
      if (legs < drawn) {
        const kept = Math.max(0, Math.floor(legs / (cols * 2)) - 1);
        context.save();
        context.beginPath();
        context.rect(0, 0, width, height - kept * cell);
        context.clip();
        context.clearRect(0, 0, width, height);
        for (let leg = Math.max(0, kept - 2) * cols * 2; leg < legs; leg++) drawLeg(context, grid, leg, yarn);
        context.restore();
        drawn = legs;
      }
      for (; drawn < legs; drawn++) drawLeg(context, grid, drawn, yarn);

      const reveal = smooth(clamp((state.finish - CROSS_MS) / REVEAL_MS));
      const blur = (amount: number) => (still || !reveal || !amount ? "" : `blur(${amount}px)`);
      fabric.current!.style.opacity = String(1 - reveal);
      fabric.current!.style.filter = blur(reveal * REVEAL_BLUR);
      if (picture.current) picture.current.style.filter = blur((1 - reveal) * PHOTO_BLUR);
    };

    const drawTools = () => {
      const { width, height, cell, needle } = grid;
      const away = 1 - smooth(state.enter);
      tools.current!.style.opacity = String(state.enter * (1 - clamp(((state.finish - CROSS_MS) * 2) / REVEAL_MS)));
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
        threads.current[i]!.setAttribute("d", `M${tieX} ${tieY}Q${(tieX + endX) / 2 - side * (11 + wave * 5)} ${Math.max(tieY, endY) + 6 + state.snap * 28} ${endX} ${endY}`);
        if (side > 0) return;
        const broken = smooth(state.snap);
        const swing = Math.sin(state.snap * Math.PI * 3) * (1 - state.snap) * ballSize;
        const joined = [ballX - ballSize * 3, ballY + ballSize * 3.5, tieX + needle * 0.35, tieY - 26 - wave * 5, tieX, tieY];
        const drop = Math.min(height * 0.34, Math.max(ballSize * 2.5, (tieY - ballY) * 0.55));
        const hanging = [ballX - ballSize * 2.4, ballY + drop * 0.45, ballX - ballSize + swing, ballY + drop * 0.65, ballX - ballSize * 2.2 + swing, ballY + drop];
        const [c1x, c1y, c2x, c2y, tipX, tipY] = joined.map((value, k) => value + (hanging[k] - value) * broken);
        const fray = broken * 7;
        const frayed = `l${-fray * 0.6} ${fray}M${tipX} ${tipY}l${fray * 0.2} ${fray * 1.1}M${tipX} ${tipY}l${fray * 0.8} ${fray * 0.7}`;
        feed.current!.setAttribute("d", small ? "" : `M${ballX - ballSize * 0.7} ${ballY + ballSize * 0.5}C${c1x} ${c1y} ${c2x} ${c2y} ${tipX} ${tipY}${frayed}`);
      });
    };

    const draw = () => {
      if (!grid.width) return;
      drawFabric();
      drawTools();
    };

    const resize = ([{ contentRect }]: ResizeObserverEntry[]) => {
      const { width, height } = contentRect;
      if (!width || !height) return;
      Object.assign(host.style, { borderRadius: "0", clipPath: `path("${squircle(width, height, CARD_RADIUS)}")` });
      const cols = Math.ceil(width / CELL);
      const cell = width / cols;
      grid = { width, height, cell, cols, rows: Math.ceil(height / cell), needle: Math.min(180, width * 0.31, height * 0.52) };
      const density = Math.min(3, devicePixelRatio);
      canvas.current!.width = width * density;
      canvas.current!.height = height * density;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.lineCap = "round";
      drawn = 0;
      const radius = Math.max(1.3, grid.needle * 0.0187);
      const neck = grid.needle - radius * 7;
      const [half, drop] = [radius * 1.5, radius * 5];
      for (const element of needles.current) {
        const [shaft, end, ...loops] = element!.children;
        shaft.setAttribute("d", `M0 ${-radius}H${neck}Q${grid.needle - radius * 2} ${-radius * 0.6} ${grid.needle} 0Q${grid.needle - radius * 2} ${radius * 0.6} ${neck} ${radius}H0Z`);
        end.setAttribute("r", String(radius * 2.2));
        for (const loop of loops) {
          loop.setAttribute("d", `M${-half} ${-radius * 1.1}C${-half * 2} ${drop} ${half * 2} ${drop} ${half} ${-radius * 1.1}`);
          loop.setAttribute("stroke-width", String(radius * 1.25));
        }
      }
      draw();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < MIN_FRAME_MS) return;
      const busy = advance(Math.min(now - last, 50));
      last = now;
      draw();
      if (busy) return;
      cancelAnimationFrame(raf);
      raf = 0;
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
      <div ref={root} className="relative w-full overflow-hidden rounded-3xl" style={{ aspectRatio, background: linen }}>
        {image && <img key={status} ref={picture} src={image} decoding="async" alt={shown ? alt : ""} onError={() => setFailed(image)} className="absolute inset-0 size-full object-cover" />}
        <div ref={fabric} hidden={shown} className={cn("absolute inset-0", phase === "error" && "brightness-95 saturate-50 transition-[filter] duration-500")} style={{ background: `${LINEN}, ${linen}` }}>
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
        {shown && onShare && (
          <button
            type="button"
            aria-label="Share image"
            onClick={onShare}
            className={cn("absolute bottom-[9px] right-[9px] size-7 rounded-full bg-black/20 text-white backdrop-blur-[6px] transition-[opacity,background-color] duration-500 after:absolute after:-inset-2 hover:bg-black/35 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white", revealed === "knitted" && "starting:opacity-0")}
          >
            <svg aria-hidden viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-full">
              <path d={SHARE_ICON} transform="translate(8 8)" />
            </svg>
          </button>
        )}
      </div>
      <div className={showStatus ? "mt-3 flex min-h-10 items-center justify-between gap-3 px-1.5 text-[#1d1d1d]" : phase === "error" ? "absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 py-2 pl-3 pr-2 text-[#1d1d1d] drop-shadow-sm" : "sr-only"} style={!showStatus && phase === "error" ? PANEL_SHAPE : undefined}>
        <div className="min-w-0 flex-1">
          <p className="flex items-center justify-between gap-2 text-base font-medium leading-5">
            <span role="status" className={cn(phase === "error" && "max-w-40")}>
              {stage}
            </span>
            {phase === "generating" && percent !== undefined && (
              <span aria-hidden className="rounded-full px-2 py-0.5 text-xs tabular-nums leading-4" style={{ color: yarn, background: `color-mix(in srgb, ${yarn} 10%, transparent)` }}>
                {percent}%
              </span>
            )}
          </p>
          {showStatus && prompt && !shown && phase !== "error" && <p className="mt-0.5 truncate text-sm leading-4 text-[#1d1d1d]/60">Prompt: {prompt}</p>}
        </div>
        {phase === "error" && onRetry && (
          <button type="button" onClick={onRetry} className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium leading-4 text-white outline-offset-2 focus-visible:outline-2" style={RETRY_SHAPE}>
            Try again
          </button>
        )}
      </div>
      {phase === "generating" && <div role="progressbar" aria-label="Image generation" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="sr-only" />}
    </div>
  );
}
