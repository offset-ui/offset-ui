// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Offset UI. Keep this notice with any copy of this file.
"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Squircle } from "@squircle-js/react";
import { animate, cancelFrame, frame, useInView, useMotionValue, useReducedMotion, type FrameData } from "motion/react";
import { cn } from "@/lib/utils";

export type MusicOrbitProps = {
  autoplay?: boolean;
  speed?: number;
  interactive?: boolean;
  className?: string;
};

const ALBUMS = [
  { title: "Slow Horizon", artist: "Mira Vale", seconds: 214, art: "radial-gradient(circle at 50% 46%, #ffd9b0 0 24%, transparent 24.6%), linear-gradient(#e2653b, #f3a66c 46%, #7a2f3d 46.4%, #35182b)" },
  { title: "Glass Garden", artist: "Noor & Finch", seconds: 187, art: "radial-gradient(circle at 24% 30%, #dfe9cf 0 20%, transparent 20.6%), radial-gradient(circle at 72% 52%, #6f8f6b 0 34%, transparent 34.6%), linear-gradient(160deg, #b9ccb0, #4d6a55)" },
  { title: "Night Ferry", artist: "Oda Lund", seconds: 251, art: "radial-gradient(circle at 70% 24%, #f2ead8 0 9%, transparent 9.6%), repeating-linear-gradient(transparent 0 9px, #ffffff1c 9px 10px), linear-gradient(#1f2f46, #47617f 60%, #16202f)" },
  { title: "Paper Suns", artist: "The Marlows", seconds: 203, art: "repeating-radial-gradient(circle at 50% 104%, #c9502f 0 15px, #e9b48a 15px 30px)" },
  { title: "Lilac Hours", artist: "June Aster", seconds: 238, art: "radial-gradient(circle at 50% 42%, #5f9c80 0 25%, transparent 25.6%), linear-gradient(#a9a6bb, #cfcde6 55%, #8f8cc0)" },
  { title: "Low Tide", artist: "Harbour Kids", seconds: 176, art: "radial-gradient(120% 46% at 20% 78%, #24464c 0 99%, transparent), radial-gradient(120% 50% at 84% 66%, #5b8d8f 0 99%, transparent), linear-gradient(#cfdcd6, #93b3b0)" },
  { title: "Red Corridor", artist: "Ivo Sand", seconds: 229, art: "linear-gradient(118deg, transparent 48%, #c65a37 48.4% 70%, #7d2c22 70.4%), linear-gradient(#57433f, #2c2221)" },
  { title: "Soft Machines", artist: "Pale Circuit", seconds: 195, art: "repeating-linear-gradient(90deg, #d9d7d2 0 13px, #a39f98 13px 26px, #6d6a66 26px 39px)" },
  { title: "Juniper", artist: "Wren Hollis", seconds: 222, art: "conic-gradient(from 210deg at 50% 46%, #31442f, #90a06c, #e3dcb4, #6b7d4d, #31442f)" },
  { title: "Afterglow", artist: "Sana Reyes", seconds: 264, art: "radial-gradient(circle at 50% 44%, #fbe3d6, #e58f8a 34%, #7d5a94 68%, #2f2b55)" },
  { title: "Stone Fruit", artist: "Cleo Park", seconds: 181, art: "radial-gradient(circle at 34% 40%, #f0a35e 0 27%, transparent 27.6%), radial-gradient(circle at 66% 54%, #b8434b 0 27%, transparent 27.6%), linear-gradient(#e8d9c5, #c9a78a)" },
  { title: "Blue Static", artist: "Tomas Ek", seconds: 208, art: "repeating-conic-gradient(from 12deg at 0 0, #2d4b8e 0 6deg, #7c9bd6 6deg 12deg)" },
];

const COUNT = ALBUMS.length;
const STEP = 360 / COUNT;
const VIEW = { width: 720, height: 520, origin: 278 };
const CARD = { width: 232, height: 312, radius: 44, rim: 6, depth: 8, rest: 0.48, front: 0.82, frontNarrow: 1.15 };
const TILT = 28;
const PERSPECTIVE = 1300;
const RADIUS = 205;
const PUSH = 46;
const DISC = 290;
const DISC_HEIGHT = 34;
const FACE = { width: CARD.width - CARD.rim * 2, height: CARD.height - CARD.rim * 2, radius: CARD.radius - CARD.rim };
const DOCK = { inset: 8, edge: 1.5, hidden: 82 };
const SETTLE = { type: "spring", stiffness: 110, damping: 21, restDelta: 0.01, restSpeed: 0.05 } as const;
const THROW = { ...SETTLE, stiffness: 38, damping: 10 } as const;
const GLIDE = THROW.damping / THROW.stiffness;
const FLICK_VELOCITY = 60;
const MAX_VELOCITY = 1200;
const TRACK_VELOCITY = 150;
const IDLE_MS = 3000;
const HOLD_MS = 350;
const DETENT_MS = 8;
const DRAG_PX = 6;
const WHEEL_PX = 150;
const WHEEL_BIAS = 0.35;
const WHEEL_SETTLE_MS = 140;

const RAD = Math.PI / 180;
const wrap = (deg: number) => deg - 360 * Math.round(deg / 360);
const snap = (deg: number) => Math.round(deg / STEP) * STEP;
const indexAt = (deg: number) => ((Math.round(-deg / STEP) % COUNT) + COUNT) % COUNT;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function pose(i: number, angle: number) {
  const at = wrap(i * STEP + angle);
  const away = Math.abs(at);
  const near = Math.min(1, Math.max(0, (0.75 - away / STEP) / 0.55));
  const focus = near * near * (3 - 2 * near);
  const reach = RADIUS + PUSH * focus;
  const turn = -Math.sign(at) * (90 - away) * (1 - focus);
  return {
    transform: `perspective(${PERSPECTIVE}px) rotateX(-${TILT}deg) translate3d(${(reach * Math.sin(at * RAD)).toFixed(2)}px, 0px, ${(reach * Math.cos(at * RAD)).toFixed(2)}px) rotateY(${turn.toFixed(2)}deg)`,
    "--depth": Math.round(reach * Math.cos(at * RAD)),
    "--focus": focus.toFixed(3),
    "--fade": (0.8 + 0.2 * Math.max(focus, Math.cos(at * RAD))).toFixed(3),
  };
}

function project(radius: number, height: number, deg: number) {
  const z = radius * Math.cos(deg * RAD);
  const scale = PERSPECTIVE / (PERSPECTIVE - height * Math.sin(TILT * RAD) - z * Math.cos(TILT * RAD));
  return `${(radius * Math.sin(deg * RAD) * scale).toFixed(1)} ${((z * Math.sin(TILT * RAD) - height * Math.cos(TILT * RAD)) * scale).toFixed(1)}`;
}

const arc = (radius: number, height: number, from: number, to: number) =>
  Array.from({ length: 121 }, (_, i) => project(radius, height, from + ((to - from) * i) / 120)).join("L");
const ring = (radius: number, height = 0) => `M${arc(radius, height, 0, 360)}Z`;
const RIM = `M${arc(DISC, 0, -92, 92)}L${arc(DISC, -DISC_HEIGHT, 92, -92)}Z`;
const TICKS = Array.from({ length: 72 }, (_, i) => `M${project(i % 6 ? 279 : 273, 0, i * 5)}L${project(284, 0, i * 5)}`).join("");

const ICONS = {
  previous: "M11 6.5v11L3.5 12ZM20 6.5v11L12.5 12Z",
  next: "M13 6.5v11l7.5-5.5ZM4 6.5v11l7.5-5.5Z",
  play: "M8.5 5.5v13l10-6.5Z",
  pause: "M8.5 6.5v11M15.5 6.5v11",
};

function Glyph({ icon, className }: { icon: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor" stroke="currentColor" strokeWidth={icon === "pause" ? 4 : 2} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[icon]} />
    </svg>
  );
}

function Plate({ inset = 0, className, children }: { inset?: number; className: string; children?: ReactNode }) {
  return (
    <div className={cn("mo-plate", className)} style={{ inset }}>
      <Squircle asChild cornerRadius={CARD.radius - inset}>
        <div className="mo-fill absolute inset-0">{children}</div>
      </Squircle>
    </div>
  );
}

export function MusicOrbit({ autoplay = true, speed = 6, interactive = true, className }: MusicOrbitProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement[]>([]);
  const seek = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const live = useRef<HTMLParagraphElement>(null);
  const motion = useRef({ target: 0, active: 0, cruise: 0, elapsed: 0, touched: -IDLE_MS, over: false, focused: false, engaged: false });
  const press = useRef<{ id: number; x: number; angle: number; at: number; card: number; dragged: boolean } | null>(null);
  const angle = useMotionValue(0);
  const reduce = useReducedMotion();
  const visible = useInView(root);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cruising = autoplay && !reduce;

  const showProgress = (elapsed: number) => {
    motion.current.elapsed = elapsed;
    seek.current!.value = `${elapsed}`;
    seek.current!.style.setProperty("--played", `${(elapsed / ALBUMS[motion.current.active].seconds) * 100}%`);
    seek.current!.ariaValueText = time.current!.textContent = clock(elapsed);
  };

  const spinTo = (target: number, thrown?: number) => {
    motion.current.target = target;
    motion.current.cruise = 0;
    motion.current.touched = performance.now();
    if (reduce) angle.set(target);
    else animate(angle, target, thrown ? { ...THROW, velocity: thrown } : SETTLE);
  };
  const heading = () => (angle.isAnimating() ? motion.current.target : angle.get());
  const skip = (by: number) => spinTo(snap(heading()) - by * STEP);
  const select = (i: number) => spinTo(angle.get() - wrap(i * STEP + angle.get()));
  const toggle = () => {
    spinTo(snap(heading()));
    setPlaying(!playing);
  };

  useEffect(
    () =>
      angle.on("change", (value) => {
        const m = motion.current;
        cards.current.forEach((card, i) => Object.entries(pose(i, value)).forEach(([key, v]) => card.style.setProperty(key, `${v}`)));
        const front = indexAt(value);
        if (front === m.active || (angle.isAnimating() && Math.abs(angle.getVelocity()) > TRACK_VELOCITY)) return;
        showProgress(0);
        m.active = front;
        setActive(front);
        if (m.cruise) return;
        live.current!.textContent = `${ALBUMS[front].title}, ${ALBUMS[front].artist}`;
        navigator.vibrate?.(DETENT_MS);
      }),
    [angle],
  );

  const tick = useRef<(data: FrameData) => void>(null);
  useEffect(() => {
    tick.current = ({ delta }) => {
      const m = motion.current;
      if (playing) {
        const elapsed = m.elapsed + delta / 1000;
        const ended = elapsed >= ALBUMS[m.active].seconds;
        showProgress(ended ? 0 : elapsed);
        if (ended) skip(1);
        return;
      }
      const busy = press.current || m.over || m.focused || angle.isAnimating() || performance.now() - m.touched < IDLE_MS;
      m.cruise += ((busy ? 0 : speed) - m.cruise) * 0.05;
      if (Math.abs(m.cruise) < 0.01) m.cruise = 0;
      else if (!press.current && !angle.isAnimating()) angle.set(angle.get() - (m.cruise * delta) / 1000);
    };
  });

  const running = visible && (playing || cruising);
  useEffect(() => {
    if (!running) return;
    const step = (data: FrameData) => tick.current!(data);
    frame.update(step, true);
    return () => cancelFrame(step);
  }, [running]);

  const wheel = useRef<(e: WheelEvent) => void>(null);
  const settle = useRef(0);
  useEffect(() => {
    wheel.current = (e) => {
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (press.current || (!sideways && !motion.current.engaged)) return;
      e.preventDefault();
      e.stopPropagation();
      const pixels = (sideways ? e.deltaX : e.deltaY) * (e.deltaMode ? 33 : 1);
      spinTo(heading() - (pixels / WHEEL_PX) * STEP);
      clearTimeout(settle.current);
      settle.current = window.setTimeout(() => spinTo(snap(heading() - Math.sign(pixels) * WHEEL_BIAS * STEP)), WHEEL_SETTLE_MS);
    };
  });
  useEffect(() => {
    const el = root.current!;
    const onWheel = (e: WheelEvent) => wheel.current!(e);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(settle.current);
      angle.stop();
    };
  }, [angle]);

  const cardAt = (target: EventTarget) => Number((target as Element).closest<HTMLElement>("[data-card]")?.dataset.card ?? -1);

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    motion.current.engaged = true;
    if (press.current || e.button || (e.target as Element).closest("button, input")) return;
    clearTimeout(settle.current);
    motion.current.cruise = 0;
    angle.stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    press.current = { id: e.pointerId, x: e.clientX, angle: angle.get(), at: e.timeStamp, card: cardAt(e.target), dragged: false };
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (p?.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    p.dragged ||= Math.abs(dx) > DRAG_PX;
    if (p.dragged) angle.set(p.angle + (dx * VIEW.width) / e.currentTarget.getBoundingClientRect().width / (RADIUS + PUSH) / RAD);
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (p?.id !== e.pointerId) return;
    press.current = null;
    const tapped = e.type === "pointerup" && !p.dragged && e.timeStamp - p.at < HOLD_MS;
    if (tapped && p.card >= 0) return select(p.card);
    const velocity = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, angle.getVelocity()));
    const thrown = p.dragged && Math.abs(velocity) > FLICK_VELOCITY ? velocity : 0;
    spinTo(snap(angle.get() + thrown * GLIDE), thrown);
  };

  const keys: Record<string, () => void> = {
    ArrowLeft: () => skip(-1),
    ArrowRight: () => skip(1),
    Home: () => select(0),
    End: () => select(COUNT - 1),
    " ": toggle,
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!keys[e.key] || e.target instanceof HTMLInputElement || (e.key === " " && e.target !== e.currentTarget)) return;
    e.preventDefault();
    keys[e.key]();
  };
  const skipFromButton = (by: number) => {
    root.current!.focus({ preventScroll: true });
    skip(by);
  };

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label="Music collection. Use the arrow keys to browse and Space to play."
      tabIndex={0}
      inert={!interactive}
      onPointerDown={grab}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerOver={(e) => void (motion.current.over = e.pointerType === "mouse" && cardAt(e.target) >= 0)}
      onPointerLeave={() => Object.assign(motion.current, { over: false, engaged: false, touched: performance.now() })}
      onFocus={(e) => Object.assign(motion.current, { focused: e.target.matches(":focus-visible"), engaged: true })}
      onBlur={() => Object.assign(motion.current, { focused: false, touched: performance.now() })}
      onKeyDown={onKeyDown}
      className={cn("mo relative w-full cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing", className)}
      style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
    >
      <style href="music-orbit" precedence="default">{CSS}</style>
      <p ref={live} aria-live="polite" className="sr-only" />
      <div className="mo-stage">
        <svg viewBox={`${-VIEW.width / 2} ${-VIEW.origin} ${VIEW.width} ${VIEW.height}`} aria-hidden className="absolute inset-0 overflow-visible">
          <defs>
            <linearGradient id={`${id}rim`}>
              <stop stopColor="#cfd1d6" />
              <stop offset=".18" stopColor="#f1f2f4" />
              <stop offset=".5" stopColor="#fff" />
              <stop offset=".8" stopColor="#eeeff1" />
              <stop offset="1" stopColor="#c6c8ce" />
            </linearGradient>
            <radialGradient id={`${id}floor`} cy=".46">
              <stop offset=".2" stopColor="#fff" />
              <stop offset=".62" stopColor="#e9ebef" />
              <stop offset=".86" stopColor="#f4f5f7" />
              <stop offset=".95" stopColor="#fff" />
            </radialGradient>
          </defs>
          <path d={ring(DISC * 1.02, -DISC_HEIGHT - 26)} fill="#5b6070" opacity=".34" style={{ filter: "blur(20px)" }} />
          <path d={ring(DISC, -DISC_HEIGHT)} fill={`url(#${id}rim)`} />
          <path d={RIM} fill={`url(#${id}rim)`} />
          <path d={ring(DISC)} fill={`url(#${id}floor)`} stroke="#fff" strokeWidth="2" />
          <path d={ring(268)} fill="none" stroke="#1d2433" strokeOpacity=".07" className="in-focus-visible:[stroke-opacity:.8] in-focus-visible:[stroke-width:3]" />
          <path d={ring(112)} fill="#fff" stroke="#1d2433" strokeOpacity=".06" />
          <path d={TICKS} stroke="#1d2433" strokeOpacity=".28" />
          <path d={`M${project(270, 0, 0)}L${project(283, 0, 0)}`} stroke="#f0452a" strokeWidth="6" strokeLinecap="round" />
        </svg>
        {ALBUMS.map(({ title, artist, seconds, art }, i) => (
          <div key={title} ref={(el) => void (cards.current[i] = el!)} data-card={i} className="mo-slot" style={pose(i, 0) as CSSProperties}>
            <div className="mo-shadow" />
            <div className="mo-card">
              <div className="mo-lift">
                {["mo-glass", "mo-glass mo-glass-front"].map((sheet) => (
                  <Plate key={sheet} className={sheet}>
                    <div className="mo-stain" style={{ background: art }} />
                  </Plate>
                ))}
                <Plate inset={CARD.rim} className="mo-face">
                  <div className="mo-art" data-playing={playing && i === active} style={{ background: art }} />
                  <div className="mo-dock" inert={i !== active}>
                    <Squircle asChild cornerRadius={FACE.radius - DOCK.inset}>
                      <div className="mo-edge absolute inset-0" />
                    </Squircle>
                    <Squircle asChild cornerRadius={FACE.radius - DOCK.inset - DOCK.edge}>
                      <div className="absolute" style={{ inset: DOCK.edge }}>
                        <div className="mo-lens" style={{ background: art }} />
                        <div className="mo-frost">
                          <div className="mo-lens" style={{ background: art }} />
                        </div>
                      </div>
                    </Squircle>
                    <div className="relative px-3.5 pt-2.5 pb-2">
                      <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] leading-5 font-semibold tracking-[-0.2px]">{title}</p>
                          <p className="truncate text-xs leading-4 font-medium text-white/85">{artist}</p>
                        </div>
                        <div aria-hidden className="mo-levels" data-playing={playing && i === active}><i /><i /><i /><i /></div>
                      </div>
                      <div className="mo-player">
                        <input ref={i === active ? seek : undefined} type="range" aria-label="Seek" defaultValue={0} max={seconds} step="any" onChange={(e) => showProgress(e.target.valueAsNumber)} className="mo-seek" />
                        <div aria-hidden className="flex justify-between text-[10px] leading-3 font-medium text-white/85 tabular-nums">
                          <span ref={i === active ? time : undefined}>0:00</span>
                          <span>{clock(seconds)}</span>
                        </div>
                        <div className="flex items-center justify-center gap-3">
                          <button type="button" aria-label="Previous track" onClick={() => skipFromButton(-1)} className="mo-button [--nudge:-2px]"><Glyph icon="previous" className="size-6" /></button>
                          <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className="mo-button mo-button-main">
                            <Glyph icon="play" className={cn("mo-swap", playing && "mo-swap-out")} />
                            <Glyph icon="pause" className={cn("mo-swap", !playing && "mo-swap-out")} />
                          </button>
                          <button type="button" aria-label="Next track" onClick={() => skipFromButton(1)} className="mo-button [--nudge:2px]"><Glyph icon="next" className="size-6" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Plate>
                <Plate className="mo-glare">
                  <div className="mo-sheen" />
                </Plate>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const CSS = `
.mo { container-type: inline-size; }
.mo-stage { --front: ${CARD.front}; position: absolute; width: ${VIEW.width}px; height: ${VIEW.height}px; transform-origin: 0 0; scale: tan(atan2(100cqw, ${VIEW.width}px)); }
.mo-slot, .mo-card, .mo-lift { position: absolute; transform-style: preserve-3d; }
.mo-slot { left: 50%; top: ${VIEW.origin}px; z-index: calc(var(--depth) + ${RADIUS}); }
.mo-card { left: ${-CARD.width / 2}px; bottom: 0; width: ${CARD.width}px; height: ${CARD.height}px; transform-origin: 50% 100%; transform: translateY(calc(var(--focus) * -14px)) rotateX(calc(var(--focus) * ${TILT}deg)) scale(calc(${CARD.rest} + (var(--front) - ${CARD.rest}) * var(--focus))); }
.mo-lift { inset: 0; transform-origin: 50% 100%; transition: transform .4s cubic-bezier(.23, 1, .32, 1), scale .25s cubic-bezier(.23, 1, .32, 1); }
.mo-plate { position: absolute; opacity: var(--fade); transition: opacity .3s; }
.mo-fill { overflow: hidden; }
.mo-glass { transform: translateZ(${-CARD.depth}px); border-radius: ${CARD.radius}px; box-shadow: 0 0 2px #4a526880, 0 12px 22px -4px #262c3d38; }
.mo-glass-front { transform: translateZ(${-CARD.depth / 2}px); box-shadow: none; }
.mo-glass .mo-fill { background: #ffffffb3; }
.mo-glass .mo-fill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, #ffffffe6, #ffffff40 28%, #ffffff26 62%, #ffffffcc); }
.mo-stain { position: absolute; inset: -6px; filter: blur(9px) saturate(1.5); opacity: .55; }
.mo-face { color: #fff; }
.mo-art { position: absolute; inset: 0; transition: scale 1.1s cubic-bezier(.23, 1, .32, 1); }
.mo-art[data-playing=true] { scale: 1.06; }
.mo-dock { --rise: calc((1 - var(--focus)) * ${DOCK.hidden}px); position: absolute; inset: auto ${DOCK.inset}px ${DOCK.inset}px; transform: translateY(var(--rise)); }
.mo-edge { background: linear-gradient(140deg, #fffffff2, #ffffff59 30%, #ffffff33 60%, #ffffffbf); }
.mo-lens { position: absolute; left: ${-DOCK.inset - DOCK.edge}px; bottom: ${-DOCK.inset - DOCK.edge}px; width: ${FACE.width}px; height: ${FACE.height}px; transform: translateY(calc(var(--rise) * -1)) scale(1.08); filter: blur(1.5px) saturate(1.4) brightness(.88); }
.mo-frost { position: absolute; inset: 0; overflow: hidden; mask: linear-gradient(90deg, transparent, #000 6px calc(100% - 6px), transparent) intersect, linear-gradient(transparent, #000 6px calc(100% - 6px), transparent); }
.mo-frost .mo-lens { filter: blur(14px) saturate(1.9) contrast(.7) brightness(.6); }
.mo-player { margin-top: 4px; opacity: var(--focus); }
.mo-seek { --track: 4px; display: block; width: 100%; height: 18px; appearance: none; background: linear-gradient(90deg, #fff var(--played, 0%), #ffffff4d 0) center / 100% var(--track) no-repeat; mask: linear-gradient(#000 0 0) center / 100% var(--track) no-repeat; cursor: pointer; touch-action: none; outline: none; }
.mo-seek::-webkit-slider-thumb { appearance: none; width: 1px; height: 18px; }
.mo-seek::-moz-range-thumb { width: 1px; height: 18px; border: 0; opacity: 0; }
.mo-seek:hover, .mo-seek:active, .mo-seek:focus-visible { --track: 8px; }
.mo-button { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 99px; cursor: pointer; transition: scale .16s cubic-bezier(.23, 1, .32, 1); }
.mo-button svg { transition: translate .25s cubic-bezier(.23, 1, .32, 1), opacity .2s, scale .25s cubic-bezier(.23, 1, .32, 1), filter .2s; }
.mo-button:active { scale: .92; }
.mo-button:active svg { translate: var(--nudge, 0); }
.mo-button:focus-visible { outline: 2px solid #fff; }
.mo-button-main { color: #15171f; background: #fff; }
.mo-swap { grid-area: 1 / 1; width: 26px; height: 26px; }
.mo-swap-out { opacity: 0; scale: .4; filter: blur(3px); }
.mo-levels { display: flex; align-items: center; gap: 2px; height: 14px; opacity: 0; transition: opacity .3s; }
.mo-levels[data-playing=true] { opacity: 1; }
.mo-levels[data-playing=true] i { animation-play-state: running; }
.mo-levels i { width: 2.5px; height: 100%; border-radius: 9px; background: #fff; animation: mo-level .9s ease-in-out infinite alternate paused; }
.mo-levels i:nth-child(2) { animation-delay: -.5s; }
.mo-levels i:nth-child(3) { animation-delay: -.2s; }
.mo-levels i:nth-child(4) { animation-delay: -.75s; }
@keyframes mo-level { from { scale: 1 .25; } 60% { scale: 1 .6; } to { scale: 1 1; } }
.mo-glare { transform: translateZ(1px); pointer-events: none; }
.mo-glare .mo-fill { background: linear-gradient(140deg, #ffffff73, #ffffff14 18%, transparent 34%); }
.mo-sheen { position: absolute; inset: -20% -60%; background: linear-gradient(105deg, transparent 42%, #ffffff8c 50%, transparent 58%); opacity: calc(4 * var(--focus) * (1 - var(--focus))); transform: translateX(calc((var(--focus) - .5) * 70%)); }
.mo-shadow { position: absolute; left: -72px; width: 144px; height: 60px; transform-origin: 0 0; transform: rotateX(90deg) translateY(-30px); background: radial-gradient(closest-side, #262c3d66, transparent); opacity: .7; pointer-events: none; }
@media (hover: hover) and (pointer: fine) { .mo-slot:hover .mo-lift { transform: translateZ(calc((1 - var(--focus)) * 16px)) scale(calc(1.1 - var(--focus) * .1)); } .mo-slot:hover .mo-plate { opacity: 1; } }
.mo-slot:active:not(:has(:is(button, input):active)) .mo-lift { scale: .97; transform: translateZ(24px) scale(1.16); transition: scale .1s ease-out, transform .4s cubic-bezier(.23, 1, .32, 1) ${HOLD_MS}ms; }
@container (width < 480px) { .mo-stage { --front: ${CARD.frontNarrow}; } }
@media (prefers-reduced-motion: reduce) { .mo * { transition: none !important; animation: none !important; } }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { .mo-frost { mask: none; background: #16181f; } .mo-frost .mo-lens { display: none; } }
`;
