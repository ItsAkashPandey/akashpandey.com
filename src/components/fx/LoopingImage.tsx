"use client";
/* eslint-disable @next/next/no-img-element -- an animated render; next/image would re-encode it */

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

/**
 * A still that turns into its animated version near the screen. The
 * animation's first frame is the still, so the change does not show. Reduced
 * motion and Save-Data keep the still.
 */
export default function LoopingImage({
  src,
  still,
  alt,
  className,
}: {
  src: string;
  /** The first frame. */
  still: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      connection?.saveData
    )
      return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(element);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <img
        src={still}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      {near && (
        <img
          src={src}
          alt=""
          onLoad={() => setLoaded(true)}
          className={cn(
            "absolute inset-0 size-full object-cover",
            !loaded && "invisible",
          )}
        />
      )}
    </div>
  );
}
