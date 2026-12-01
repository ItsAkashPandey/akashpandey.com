"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

/**
 * A short clip that plays once when it scrolls into view and holds on its
 * last frame: a still of that frame sits on top when it ends, so the stop is
 * invisible. Muted, inline, fetched only when it starts. Reduced motion
 * and Save-Data get the still. No controls: it pauses itself off screen,
 * picks up again when it comes back, and pointing at it replays it.
 */
export default function PlayOnceVideo({
  src,
  still,
  label,
  className,
}: {
  src: string;
  /** The last frame, also the poster. */
  still: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "ended">(
    "idle",
  );
  const calmRef = useRef(false);
  const startedRef = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    calmRef.current =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      Boolean(connection?.saveData);
    if (calmRef.current) {
      setState("ended");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (entry.intersectionRatio > 0.45 && !startedRef.current) {
            startedRef.current = true;
            setState("playing");
            video.play().catch(() => setState("ended"));
          } else if (startedRef.current && video.paused && !video.ended) {
            video
              .play()
              .then(() => setState("playing"))
              .catch(() => setState("ended"));
          }
        } else if (!video.paused) {
          video.pause();
          setState("paused");
        }
      },
      { threshold: [0, 0.5], rootMargin: "200px 0px" },
    );
    io.observe(video);
    const onHidden = () => {
      if (document.hidden && !video.paused) {
        video.pause();
        setState("paused");
      }
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, []);

  const replay = () => {
    const video = ref.current;
    if (!video || calmRef.current || state !== "ended") return;
    video.currentTime = 0;
    video
      .play()
      .then(() => setState("playing"))
      .catch(() => setState("ended"));
  };

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onPointerEnter={replay}
    >
      <video
        ref={ref}
        muted
        playsInline
        preload="none"
        poster={still}
        aria-label={label}
        onEnded={() => setState("ended")}
        className="absolute inset-0 size-full object-cover"
      >
        <source src={src} type="video/webm" />
      </video>
      <img
        src={still}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className={cn(
          "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-150",
          state === "ended" || state === "idle" ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
