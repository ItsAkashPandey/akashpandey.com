"use client";

import { useEffect, type RefObject } from "react";

type Options = {
  /** Largest tilt in degrees. */
  max?: number;
  /** Write the spring's position to CSS variables instead of a transform. */
  asVariables?: boolean;
  /** Element that listens for the pointer (defaults to the tilted one). */
  surface?: RefObject<HTMLElement | null>;
};

/**
 * A slow spring tilt that follows the pointer: stiffness 170, damping 26.
 * Sets `--tilt-x` / `--tilt-y` (degrees) and `--tilt-px` / `--tilt-py`
 * (-1 to 1) on the element, so layers inside it can move at their own rate
 * and a shadow can answer the other way. Off for touch and reduced motion.
 */
export function useSpringTilt(
  ref: RefObject<HTMLElement | null>,
  { max = 6, asVariables = false, surface }: Options = {},
) {
  useEffect(() => {
    const el = ref.current;
    const target = surface?.current ?? el;
    if (!el || !target) return;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = 0;
    let last: number | undefined;
    const k = 170;
    const c = 26;

    const apply = () => {
      if (asVariables) {
        el.style.setProperty("--tilt-x", `${y.toFixed(3)}deg`);
        el.style.setProperty("--tilt-y", `${x.toFixed(3)}deg`);
        el.style.setProperty("--tilt-px", (x / max).toFixed(4));
        el.style.setProperty("--tilt-py", (-y / max).toFixed(4));
      } else {
        el.style.transform = `perspective(1200px) rotateX(${y.toFixed(3)}deg) rotateY(${x.toFixed(3)}deg)`;
      }
    };

    const step = (now: number) => {
      const dt = Math.min(
        0.032,
        last === undefined ? 0.016 : (now - last) / 1000,
      );
      last = now;
      vx += (k * (tx - x) - c * vx) * dt;
      x += vx * dt;
      vy += (k * (ty - y) - c * vy) * dt;
      y += vy * dt;
      apply();
      if (
        Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) >
        0.01
      ) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        last = undefined;
      }
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      // While a button is held (a card being dragged) the stage levels out,
      // so the tilt never fights the drag.
      if (event.buttons) {
        tx = 0;
        ty = 0;
        kick();
        return;
      }
      const r = target.getBoundingClientRect();
      tx = ((event.clientX - r.left) / r.width - 0.5) * 2 * max;
      ty = -((event.clientY - r.top) / r.height - 0.5) * 2 * max;
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
    };
  }, [ref, max, asVariables, surface]);
}
