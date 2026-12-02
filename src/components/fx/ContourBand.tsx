"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

/**
 * Contour lines, like an isoline map, drawn as a band between sections.
 * They are present on load and move only for a reason: scrolling slides
 * their phase (the terrain seems to pass under the page), and the pointer
 * slowly raises a soft hill where it rests, which sinks back when it leaves.
 * Every change is eased, so nothing jumps. They draw only while the band is
 * on screen and hold still under reduced motion.
 */
const SAMPLES = 64;

type Line = {
  base: number;
  a: [number, number, number];
  f: [number, number, number];
  p: [number, number, number];
};

function makeLines(count: number, seed: number): Line[] {
  const rand = (n: number) => {
    const x = Math.sin(seed * 97.13 + n * 13.37) * 43758.5453;
    return x - Math.floor(x);
  };
  return Array.from({ length: count }, (_, i) => ({
    base: (i + 1) / (count + 1),
    a: [0.08 + rand(i) * 0.05, 0.03 + rand(i + 9) * 0.025, 0.01],
    f: [0.9 + rand(i + 3) * 0.5, 1.9 + rand(i + 5) * 0.8, 3.6 + rand(i + 7)],
    p: [rand(i + 11) * 6.28, rand(i + 13) * 6.28, rand(i + 17) * 6.28],
  }));
}

/** A smooth path through the samples: quadratic curves between midpoints. */
function smoothPath(points: [number, number][]) {
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const mx = (x + points[i + 1][0]) / 2;
    const my = (y + points[i + 1][1]) / 2;
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const end = points[points.length - 1];
  return `${d}L${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
}

function linePath(
  line: Line,
  index: number,
  count: number,
  width: number,
  height: number,
  shift: number,
  hillAt: number,
  hillHeight: number,
) {
  const points: [number, number][] = [];
  const middle = 1 - Math.abs(index - (count - 1) / 2) / count;
  for (let k = 0; k <= SAMPLES; k++) {
    const u = k / SAMPLES;
    const wave =
      line.a[0] * Math.sin(line.f[0] * u * 6.28 + line.p[0] + shift * 1.4) +
      line.a[1] * Math.sin(line.f[1] * u * 6.28 + line.p[1] - shift * 2) +
      line.a[2] * Math.sin(line.f[2] * u * 6.28 + line.p[2] + shift * 2.6);
    const hill = hillHeight * middle * Math.exp(-((u - hillAt) ** 2) / 0.02);
    points.push([u * width, (line.base + wave - hill) * height]);
  }
  return smoothPath(points);
}

export default function ContourBand({
  lines = 7,
  seed = 1,
  className,
}: {
  lines?: number;
  /** Different seeds give each band its own terrain. */
  seed?: number;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const set = makeLines(lines, seed);
    const paths = Array.from(svg.querySelectorAll("path"));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let shift = 0;
    let shiftTarget = 0;
    let hillAt = 0.5;
    let hillAtTarget = 0.5;
    let hill = 0;
    let hillTarget = 0;
    let raf = 0;
    let visible = false;

    const draw = () => {
      set.forEach((line, i) => {
        paths[i]?.setAttribute(
          "d",
          linePath(line, i, set.length, width, height, shift, hillAt, hill),
        );
      });
    };

    const measure = () => {
      const rect = svg.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      const centre = rect.top + rect.height / 2;
      // -1 when the band enters at the bottom, +1 when it leaves at the top.
      shiftTarget = 1 - (centre / window.innerHeight) * 2;
    };

    // Each value glides to its target; nothing is ever set in one step.
    const tick = () => {
      raf = 0;
      shift += (shiftTarget - shift) * 0.08;
      hillAt += (hillAtTarget - hillAt) * 0.06;
      hill += (hillTarget - hill) * 0.05;
      draw();
      const settling =
        Math.abs(shiftTarget - shift) > 0.0004 ||
        Math.abs(hillAtTarget - hillAt) > 0.0008 ||
        Math.abs(hillTarget - hill) > 0.0008;
      if (settling && visible) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    measure();
    shift = shiftTarget;
    draw();
    if (still) return;

    const onScroll = () => {
      measure();
      kick();
    };
    const host = (svg.parentElement ?? svg) as HTMLElement;
    const onMove = (event: PointerEvent) => {
      const rect = svg.getBoundingClientRect();
      hillAtTarget = Math.min(
        1,
        Math.max(0, (event.clientX - rect.left) / rect.width),
      );
      hillTarget = 0.16;
      kick();
    };
    const onLeave = () => {
      hillTarget = 0;
      kick();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(svg);
    const ro = new ResizeObserver(() => {
      measure();
      draw();
    });
    ro.observe(svg);
    window.addEventListener("scroll", onScroll, { passive: true });
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [lines, seed]);

  return (
    <div aria-hidden className={cn("contour-band", className)}>
      <svg ref={svgRef} className="size-full" preserveAspectRatio="none">
        {Array.from({ length: lines }, (_, i) => (
          <path
            key={i}
            className={
              i === Math.floor(lines / 2)
                ? "contour-band__line contour-band__line--accent"
                : "contour-band__line"
            }
          />
        ))}
      </svg>
    </div>
  );
}
