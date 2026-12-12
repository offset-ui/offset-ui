"use client";

import { useEffect, useRef } from "react";

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAGMENT = `
precision highp float;
uniform vec2 uRes, uPointer, uClick;
uniform float uTime, uHover, uAge;

float silk(vec2 p) {
  vec2 w = p * 2.1;
  for (int i = 1; i < 7; i++) {
    float f = float(i);
    w += vec2(.62 / f * sin(f * w.y * .85 + uTime * .32 + f * 1.7), .5 / f * cos(f * w.x * .75 - uTime * .26 + f * .9));
  }
  return .5 + .5 * sin(w.x * 1.9 + w.y * 1.2);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;

  vec2 away = p - uPointer;
  p += away * .22 * exp(-dot(away, away) * 7.) * uHover;

  vec2 fromClick = p - uClick;
  float reach = length(fromClick);
  p += normalize(fromClick + 1e-4) * .018 * sin(reach * 26. - uAge * 9.) * exp(-uAge * 1.1) * smoothstep(uAge * .75 + .05, uAge * .75 - .25, reach);

  float height = silk(p);
  vec2 slope = (vec2(silk(p + vec2(.004, 0.)), silk(p + vec2(0., .004))) - height) / .004;
  vec3 normal = normalize(vec3(-slope * .26, 1.));
  float light = clamp(dot(normal, normalize(vec3(-.45, .6, .75))), 0., 1.);
  float shade = smoothstep(.9, 0., light) * .16 + (1. - height) * .03;

  vec2 cell = abs(fract((p + slope * .0032 + normal.xy * .05) * 15.) - .5);
  shade += (1. - smoothstep(0., .05, min(cell.x, cell.y))) * .06 * (.25 + .75 * smoothstep(.8, 0., uv.y));

  float fromRings = length(p - vec2(.42 * uRes.x / uRes.y, -.18));
  for (int k = 0; k < 3; k++) {
    float phase = fract(uTime * .12 + float(k) / 3.);
    shade += smoothstep(.004, 0., abs(fromRings - phase * .75)) * (1. - phase) * smoothstep(0., .08, phase) * .1;
  }
  shade += smoothstep(.02, 0., abs(reach - uAge * .75)) * exp(-uAge * 1.6) * .1;

  gl_FragColor = vec4(vec3(.11) * shade, shade);
}`;

const FRAME_MS = 1000 / 30;

export function HeroSilk() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const area = canvas.parentElement!;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const [res, time, pointer, hover, click, age] = ["uRes", "uTime", "uPointer", "uHover", "uClick", "uAge"].map((name) => gl.getUniformLocation(program, name));

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { x: 0, y: 0, toX: 0, toY: 0, hover: 0, toHover: 0, clickX: 9, clickY: 9, clickedAt: -1e5 };
    let frame = 0;
    let drawnAt = 0;

    const draw = (now: number) => {
      state.x += (state.toX - state.x) * 0.12;
      state.y += (state.toY - state.y) * 0.12;
      state.hover += (state.toHover - state.hover) * 0.1;
      gl.uniform2f(res, canvas.width, canvas.height);
      gl.uniform1f(time, (still ? 0 : now / 1000) + 11);
      gl.uniform2f(pointer, state.x, state.y);
      gl.uniform1f(hover, state.hover);
      gl.uniform2f(click, state.clickX, state.clickY);
      gl.uniform1f(age, (now - state.clickedAt) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - drawnAt < FRAME_MS - 4) return;
      drawnAt = now;
      draw(now);
    };

    const point = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [(event.clientX - box.left - box.width / 2) / box.height, (box.top + box.height / 2 - event.clientY) / box.height];
    };
    const move = (event: PointerEvent) => {
      [state.toX, state.toY] = point(event);
      state.toHover = 1;
    };
    const leave = () => {
      state.toHover = 0;
    };
    const press = (event: PointerEvent) => {
      [state.clickX, state.clickY] = point(event);
      state.clickedAt = performance.now();
    };

    const size = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    });
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    size.observe(canvas);
    view.observe(canvas);
    if (!still) {
      area.addEventListener("pointermove", move);
      area.addEventListener("pointerleave", leave);
      area.addEventListener("pointercancel", leave);
      area.addEventListener("pointerdown", press);
    }

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointercancel", leave);
      area.removeEventListener("pointerdown", press);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full opacity-60 [mask-image:radial-gradient(closest-side,#000_35%,transparent)]" />;
}
