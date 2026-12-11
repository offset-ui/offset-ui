"use client";

import { useEffect, useRef } from "react";

const TONES = ["#ffffff", "#f3f3f1", "#e6e6e3", "#d7d7d4", "#c6c6c2", "#b4b4b0", "#a3a3a0"];
const LAYERS = 6;
const PIXEL = 2;
const MIST = 0.75;
const DRIFT = 1;
const RADIUS = 130;
const SEED = 7;
const REVEAL_MS = 3400;

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

const pack = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0;
};

const dither = (tone: number, count: number, threshold: number) => Math.min(count - 1, Math.floor(Math.min(1, Math.max(0, tone)) * (count - 1) + threshold));

const hash = (x: number, y: number, seed: number) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

const noise = (x: number, y: number, seed: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, seed: number, octaves: number) => {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise(x, y, seed + o * 31) * amp;
    norm += amp;
    x *= 2.03;
    y *= 2.03;
    amp *= 0.5;
  }
  return sum / norm;
};

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

const ridgeline = (cols: number, rows: number, layer: number, margin: number) => {
  const k = layer / (LAYERS - 1);
  const out = new Float32Array(cols + margin * 2);
  const base = rows * (0.38 + 0.66 * Math.pow(k, 1.4));
  const amp = rows * (0.2 + 0.24 * k);
  const freq = 6 - 3.8 * k;
  const flankL = rows * 0.5 * k * k * k * (0.55 + 0.6 * hash(layer, 11, SEED));
  const flankR = rows * 0.5 * k * k * k * (0.55 + 0.6 * hash(layer, 13, SEED));
  const ceil = rows * 0.17;
  const tilt = (hash(layer, 7, SEED) - 0.5) * rows * 0.34 * (0.4 + k);
  const s = SEED * 13 + layer * 101;
  for (let x = 0; x < out.length; x++) {
    const u = (x - margin) / cols;
    const r1 = 1 - Math.abs(noise(u * freq + layer * 3.7, 0.5, s) * 2 - 1);
    const r2 = 1 - Math.abs(noise(u * freq * 2.3, 3.5, s + 1) * 2 - 1);
    const f = fbm(u * freq * 4.1, 9.5, s + 2, 3);
    const e = Math.min(1.2, Math.abs(u * 2 - 1));
    const y = base - (r1 * r1 * 0.62 + r2 * 0.24 + f * 0.14) * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e);
    out[x] = y < ceil ? ceil - (ceil - y) * 0.25 : y;
  }
  return out;
};

export function RidgeDither({ className }: { className?: string }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const scene = sceneRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = new Uint32Array(TONES.map(pack));

    let cols = 1;
    let rows = 1;
    let margin = 2;
    let image: ImageData;
    let pixels = new Uint32Array(0);
    let tops: Float32Array[] = [];
    let pools: Float32Array[] = [];
    let colTop = new Float32Array(0);
    let colSlope = new Float32Array(0);
    let colPool = new Float32Array(0);
    let fog = new Float32Array(0);
    let fogW = 1;
    let fogH = 1;
    let fadeTo = 1;

    let frame = 0;
    let visible = true;
    let revealedAt: number | null = null;
    let lastDraw = 0;
    let lastTick = performance.now();
    let tx = 0;
    let ty = 0;
    let ex = 0;
    let ey = 0;
    let inside = false;
    let clear = 0;
    let target = 0;
    let parallax = 0;
    let windSpeed = 0;
    let windOffset = 0;

    const layout = () => {
      const rect = scene.getBoundingClientRect();
      cols = Math.max(8, Math.ceil(rect.width / PIXEL));
      rows = Math.max(8, Math.ceil(rect.height / PIXEL));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * PIXEL}px`;
      canvas.style.height = `${rows * PIXEL}px`;
      image = ctx.createImageData(cols, rows);
      pixels = new Uint32Array(image.data.buffer);
      margin = Math.ceil(cols * 0.045) + 3;
      fadeTo = Math.max(rows * 0.3, 128 / PIXEL);
      const ceil = Math.max(rows * 0.17, 92 / PIXEL);
      tops = [];
      pools = [];
      for (let i = 0; i < LAYERS; i++) {
        const crest = ridgeline(cols, rows, i, margin);
        for (let x = 0; x < crest.length; x++) if (crest[x] < ceil) crest[x] = ceil - (ceil - crest[x]) * 0.2;
        tops.push(crest);
        pools.push(Float32Array.from(crest, (_, x) => 0.45 + 1.1 * fbm(((x - margin) / cols) * 4, i * 5.3, SEED + 9, 2)));
      }
      colTop = new Float32Array(LAYERS * cols);
      colSlope = new Float32Array(LAYERS * cols);
      colPool = new Float32Array(LAYERS * cols);
      fogW = (cols >> 1) + 2;
      fogH = (rows >> 1) + 2;
      fog = new Float32Array(fogW * fogH);
    };

    const draw = (now: number) => {
      const dt = Math.min(64, now - lastTick);
      lastTick = now;
      const age = revealedAt === null ? -1 : now - revealedAt;
      const follow = 1 - Math.pow(0.82, dt / 16.7);
      const settle = 1 - Math.pow(0.93, dt / 16.7);
      ex += (tx - ex) * follow;
      ey += (ty - ey) * follow;
      clear += ((inside ? 1 : 0) - clear) * settle;
      target += ((still ? 0 : parallax) - target) * settle;
      windSpeed *= Math.pow(0.965, dt / 16.7);
      windOffset += (windSpeed * dt) / 1000;
      const fogTime = (still ? 0 : (now / 1000) * 0.045 * DRIFT) + windOffset;

      const sx = 9 / cols;
      const sy = 4.4 / rows;
      for (let gy = 0; gy < fogH; gy++) {
        for (let gx = 0; gx < fogW; gx++) {
          const nx = gx * sx + fogTime;
          const ny = gy * sy;
          const warp = noise(nx * 0.45 - fogTime * 0.6, ny * 0.8, 77) * 0.6;
          fog[gy * fogW + gx] = smooth(0.3, 0.74, fbm(nx + warp, ny + warp * 0.4, 31, 3));
        }
      }

      const reveal = new Float32Array(LAYERS);
      const depthK = new Float32Array(LAYERS);
      const toneBase = new Float32Array(LAYERS);
      for (let i = 0; i < LAYERS; i++) {
        const k = i / (LAYERS - 1);
        depthK[i] = k;
        reveal[i] = age < 0 ? 0 : ease((age - 380 - i * 170) / 1300);
        toneBase[i] = 0.16 + 0.76 * Math.pow(k, 1.6);
        const rise = (1 - reveal[i]) * rows * 0.09;
        const shift = Math.round(target * (0.25 + k) * 0.75 * (margin - 3));
        const crest = tops[i];
        const fogDepth = rows * (0.08 + 0.42 * k);
        for (let x = 0; x < cols; x++) {
          const at = x + margin + shift;
          colTop[i * cols + x] = crest[at] + rise;
          colSlope[i * cols + x] = crest[Math.min(crest.length - 1, at + 2)] - crest[Math.max(0, at - 2)];
          colPool[i * cols + x] = fogDepth * pools[i][at];
        }
      }
      const lift = age < 0 ? 1 : 1 - ease((age - 900) / 1800);
      const radius = RADIUS / PIXEL;

      for (let y = 0; y < rows; y++) {
        const fade = smooth(0, fadeTo, y);
        const fogRow = (y >> 1) * fogW;
        const bayerRow = (y & 7) * 8;
        const dy = (y - ey) * 1.5;
        for (let x = 0; x < cols; x++) {
          let layer = -1;
          for (let i = LAYERS - 1; i >= 0; i--) {
            if (y >= colTop[i * cols + x]) {
              layer = i;
              break;
            }
          }
          let tone = 0.05 * smooth(rows * 0.15, rows * 0.6, y);
          let mistWeight = 0.3;
          if (layer >= 0) {
            const k = depthK[layer];
            const top = colTop[layer * cols + x];
            const d = y - top;
            const depth = colPool[layer * cols + x];
            tone = toneBase[layer] * (1 - smooth(0, depth, d) * (0.88 - 0.45 * k));
            tone += Math.max(-0.2, Math.min(0.2, colSlope[layer * cols + x] * 0.06)) * (1 - smooth(0, depth * 0.5, d));
            tone += (hash(x + Math.round(top * 7), d | 0, layer) - 0.5) * 0.07 * k;
            tone *= reveal[layer];
            mistWeight = 0.95 - 0.5 * k;
          }

          let mist = fog[fogRow + (x >> 1)] * MIST * mistWeight;
          if (clear > 0.01) {
            const dx = x - ex;
            const q = (dx * dx + dy * dy) / (radius * radius);
            if (q < 4) {
              const c = clear * Math.exp(-q);
              mist *= 1 - c * 0.92;
              if (layer >= 0) tone += c * 0.16 * reveal[layer];
            }
          }
          mist = Math.min(1, mist + lift * 0.55);
          tone = (Math.min(0.93, tone) * (1 - mist) + 0.09 * mist * (1 - lift)) * fade;
          pixels[y * cols + x] = palette[dither(tone, palette.length, BAYER[bayerRow + (x & 7)])];
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    const busy = (now: number) => (revealedAt !== null && now - revealedAt < REVEAL_MS) || inside || Math.abs(windSpeed) > 0.002 || Math.abs(parallax - target) > 0.001;

    const loop = (now: number) => {
      frame = 0;
      if (!visible) return;
      if (busy(now) || now - lastDraw > 32) {
        draw(now);
        lastDraw = now;
      }
      if (!still || busy(now)) frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!frame && visible && revealedAt !== null) frame = requestAnimationFrame(loop);
    };

    const move = (event: PointerEvent) => {
      const box = scene.getBoundingClientRect();
      parallax = ((event.clientX - box.left) / box.width) * 2 - 1;
      tx = (event.clientX - box.left) / PIXEL;
      ty = (event.clientY - box.top) / PIXEL;
      const wasInside = inside;
      inside = tx >= 0 && ty >= 0 && tx < cols && ty < rows;
      if (inside && !wasInside) [ex, ey] = [tx, ty];
      wake();
    };
    const leave = () => {
      parallax = 0;
      inside = false;
      wake();
    };
    const press = () => {
      if (!inside) return;
      windSpeed += tx < cols / 2 ? 1.4 : -1.4;
      wake();
    };

    layout();
    draw(performance.now());
    const size = new ResizeObserver(() => {
      layout();
      draw(performance.now());
      wake();
    });
    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && revealedAt === null) revealedAt = still ? -Infinity : performance.now();
        if (visible) {
          lastTick = performance.now();
          wake();
        }
      },
      { threshold: 0.2 },
    );
    size.observe(scene);
    view.observe(scene);
    if (!still) {
      scene.addEventListener("pointermove", move);
      scene.addEventListener("pointerleave", leave);
      scene.addEventListener("pointerdown", press);
    }

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", leave);
      scene.removeEventListener("pointerdown", press);
    };
  }, []);

  return (
    <div ref={sceneRef} aria-hidden className={className}>
      <canvas ref={canvasRef} className="absolute bottom-0 left-0 block max-w-none [image-rendering:pixelated]" />
    </div>
  );
}
