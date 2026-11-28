"use client";

import { cn } from "@/lib/utils";
import { useRef } from "react";
import { useSpringTilt } from "./useSpringTilt";

export type Icon3DName =
  | "phenocam"
  | "satellite"
  | "drone"
  | "sprout"
  | "papers"
  | "tripod"
  | "globe"
  | "weather";

/**
 * One of the site's clay 3D icons (rendered by scripts/render-3d-assets.mjs
 * with one camera and one top-left light). It tilts toward the pointer on a
 * spring and its contact shadow slides the other way.
 */
export default function Icon3D({
  name,
  size = 96,
  className,
  tilt = true,
}: {
  name: Icon3DName;
  size?: number;
  className?: string;
  tilt?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useSpringTilt(ref, { max: tilt ? 8 : 0, asVariables: true });

  return (
    <span
      ref={ref}
      aria-hidden
      className={cn("relative inline-block shrink-0", className)}
      style={{ inlineSize: size, blockSize: size, perspective: "600px" }}
    >
      <span
        className="absolute inset-x-[18%] bottom-[2%] h-[9%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(10_14_22/0.26),transparent)]"
        style={{
          transform:
            "translate(calc(var(--tilt-px, 0) * -6px), calc(var(--tilt-py, 0) * 3px))",
        }}
      />
      <picture>
        <source srcSet={`/img/3d/${name}.avif`} type="image/avif" />
        <img
          src={`/img/3d/${name}.webp`}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="relative size-full object-contain select-none"
          style={{
            transform:
              "rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) translateZ(0)",
          }}
        />
      </picture>
    </span>
  );
}
