"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

/**
 * A small dotted orb that says the site is working. Each state moves the way
 * its word sounds:
 *
 * - `sphere`   thinking   a dotted globe turning on its axis
 * - `scan`     searching  a ring of dots with a sweep passing over them
 * - `orbit`    composing  three particles on tilted orbits round a core
 * - `ripple`   locating   dotted rings spreading out from a point
 * - `grid`     loading    a dot grid filling diagonally, tile by tile
 * - `flow`     sending    dots travelling along an arc, left to right
 *
 * It draws in the current text colour, pauses off screen and in hidden tabs,
 * and under reduced motion draws one still frame. Pair it with a visible
 * status line in an aria-live region; the canvas itself is hidden from
 * assistive tech.
 */
export type OrbVariant =
  | "sphere"
  | "scan"
  | "orbit"
  | "ripple"
  | "grid"
  | "flow";

type Props = {
  variant?: OrbVariant;
  size?: number;
  /** Stop on the current frame (for example when the job has finished). */
  paused?: boolean;
  className?: string;
};

const TAU = Math.PI * 2;

function fibonacciSphere(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) * 2) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
  });
}

type Draw = (
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  dpr: number,
) => void;

function makeDraw(variant: OrbVariant, size: number): Draw {
  const dots = size <= 24 ? 1 : size <= 48 ? 1.6 : 2.2;

  switch (variant) {
    case "sphere": {
      const pts = fibonacciSphere(size <= 24 ? 64 : 180);
      return (ctx, t, w, dpr) => {
        const c = w / 2;
        const R = c * 0.82;
        const a = t * 0.7;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const tilt = 0.32;
        const ct = Math.cos(tilt);
        const st = Math.sin(tilt);
        for (const [x, y, z] of pts) {
          const X = x * ca + z * sa;
          const Z1 = -x * sa + z * ca;
          const Y = y * ct - Z1 * st;
          const Z = y * st + Z1 * ct;
          const depth = (Z + 1.4) / 2.4;
          ctx.globalAlpha = 0.1 + 0.9 * depth * depth;
          ctx.beginPath();
          ctx.arc(
            c + X * R,
            c + Y * R,
            dpr * dots * (0.35 + depth * 0.75),
            0,
            TAU,
          );
          ctx.fill();
        }
      };
    }
    case "scan": {
      const rings = size <= 24 ? [0.78] : [0.82, 0.58, 0.34];
      return (ctx, t, w, dpr) => {
        const c = w / 2;
        const sweep = (t * 2.2) % TAU;
        rings.forEach((ring, ri) => {
          const n = Math.round((size <= 24 ? 14 : 30) * ring + 4);
          for (let i = 0; i < n; i += 1) {
            const ang = (i / n) * TAU + ri * 0.3;
            let d = (sweep - ang) % TAU;
            if (d < 0) d += TAU;
            const lit = Math.max(0, 1 - d / 2.2);
            ctx.globalAlpha = 0.14 + 0.86 * lit * lit;
            ctx.beginPath();
            ctx.arc(
              c + Math.cos(ang) * c * ring,
              c + Math.sin(ang) * c * ring,
              dpr * dots * (0.6 + lit * 0.6),
              0,
              TAU,
            );
            ctx.fill();
          }
        });
        // the sweep's leading edge
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = dpr * (size <= 24 ? 1 : 1.25);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.beginPath();
        ctx.moveTo(c, c);
        ctx.lineTo(
          c + Math.cos(sweep) * c * 0.9,
          c + Math.sin(sweep) * c * 0.9,
        );
        ctx.stroke();
      };
    }
    case "orbit": {
      const orbits = [
        { tilt: 0.0, speed: 1.6, phase: 0 },
        { tilt: 1.05, speed: -1.25, phase: 2.1 },
        { tilt: -1.05, speed: 1.05, phase: 4.2 },
      ];
      return (ctx, t, w, dpr) => {
        const c = w / 2;
        const rx = c * 0.84;
        const ry = c * 0.32;
        // core
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(c, c, dpr * dots * (size <= 24 ? 1.6 : 2.6), 0, TAU);
        ctx.fill();
        for (const orbit of orbits) {
          const co = Math.cos(orbit.tilt);
          const so = Math.sin(orbit.tilt);
          // faint path
          for (let i = 0; i < 24; i += 1) {
            const a = (i / 24) * TAU;
            const x = Math.cos(a) * rx;
            const y = Math.sin(a) * ry;
            ctx.globalAlpha = 0.12;
            ctx.beginPath();
            ctx.arc(
              c + x * co - y * so,
              c + x * so + y * co,
              dpr * dots * 0.45,
              0,
              TAU,
            );
            ctx.fill();
          }
          // particle and its trail
          for (let k = 0; k < 7; k += 1) {
            const a =
              t * orbit.speed + orbit.phase - k * 0.16 * Math.sign(orbit.speed);
            const x = Math.cos(a) * rx;
            const y = Math.sin(a) * ry;
            ctx.globalAlpha = (1 - k / 7) * 0.95;
            ctx.beginPath();
            ctx.arc(
              c + x * co - y * so,
              c + x * so + y * co,
              dpr * dots * (1.25 - k * 0.12),
              0,
              TAU,
            );
            ctx.fill();
          }
        }
      };
    }
    case "ripple": {
      return (ctx, t, w, dpr) => {
        const c = w / 2;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(c, c, dpr * dots * 1.8, 0, TAU);
        ctx.fill();
        for (let k = 0; k < 3; k += 1) {
          const p = (t * 0.45 + k / 3) % 1;
          const r = c * (0.18 + p * 0.74);
          const n = Math.round(8 + p * (size <= 24 ? 10 : 26));
          for (let i = 0; i < n; i += 1) {
            const a = (i / n) * TAU + k;
            ctx.globalAlpha = (1 - p) * 0.9;
            ctx.beginPath();
            ctx.arc(
              c + Math.cos(a) * r,
              c + Math.sin(a) * r,
              dpr * dots * 0.8,
              0,
              TAU,
            );
            ctx.fill();
          }
        }
      };
    }
    case "grid": {
      const n = size <= 24 ? 4 : 6;
      return (ctx, t, w, dpr) => {
        const pad = w * 0.16;
        const step = (w - pad * 2) / (n - 1);
        for (let i = 0; i < n; i += 1) {
          for (let j = 0; j < n; j += 1) {
            const wave = Math.sin(t * 3 - (i + j) * 0.55);
            const lit = (wave + 1) / 2;
            ctx.globalAlpha = 0.14 + lit * 0.86;
            const s = dpr * dots * (0.9 + lit * 0.9);
            ctx.beginPath();
            ctx.roundRect(
              pad + i * step - s,
              pad + j * step - s,
              s * 2,
              s * 2,
              s * 0.5,
            );
            ctx.fill();
          }
        }
      };
    }
    case "flow":
    default: {
      return (ctx, t, w, dpr) => {
        const c = w / 2;
        const count = size <= 24 ? 7 : 14;
        for (let i = 0; i < count; i += 1) {
          const p = (t * 0.55 + i / count) % 1;
          const a = Math.PI * (1 - p);
          const x = c + Math.cos(a) * c * 0.78;
          const y = c + 0.2 * c - Math.sin(a) * c * 0.62;
          const fade = Math.sin(p * Math.PI);
          ctx.globalAlpha = 0.1 + 0.9 * fade;
          ctx.beginPath();
          ctx.arc(x, y, dpr * dots * (0.6 + fade * 0.8), 0, TAU);
          ctx.fill();
        }
        // the two ends: where it leaves, where it lands
        ctx.globalAlpha = 0.5;
        for (const end of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(c + end * c * 0.78, c + 0.2 * c, dpr * dots * 1.3, 0, TAU);
          ctx.fill();
        }
      };
    }
  }
}

export default function ThinkingOrb({
  variant = "sphere",
  size = 20,
  paused = false,
  className,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(size * dpr);
    canvas.width = w;
    canvas.height = w;
    const draw = makeDraw(variant, size);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let onScreen = true;
    let start: number | undefined;
    // A still pose that reads well (orbit particles apart, sweep part-way).
    const restT = 1.3;

    const paint = (t: number) => {
      ctx.clearRect(0, 0, w, w);
      ctx.fillStyle = getComputedStyle(canvas).color;
      draw(ctx, t, w, dpr);
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      if (start === undefined) start = now - restT * 1000;
      paint((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (still || paused || !onScreen || document.hidden) {
        if (!raf) paint(restT);
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [variant, size, paused]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("inline-block shrink-0", className)}
      style={{ inlineSize: size, blockSize: size }}
    />
  );
}
