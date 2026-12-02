"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

/**
 * A short clip that loops while it is on screen, dissolving at the seam
 * instead of cutting. A still sits on top before it starts and under reduced motion. Muted, inline, fetched only when it starts. Reduced motion
 * and Save-Data get the still. No controls: it pauses itself off screen
 * and picks up again when it comes back.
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
  const [fading, setFading] = useState(false);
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

  // Loops with a dip: the clip fades out just before its end, restarts
  // while hidden and fades back in, so the jump back never shows.
  const onTime = () => {
    const video = ref.current;
    if (!video || !video.duration) return;
    if (video.duration - video.currentTime < 0.5) setFading(true);
  };
  const onEnded = () => {
    const video = ref.current;
    if (!video || calmRef.current) {
      setState("ended");
      return;
    }
    video.currentTime = 0;
    video
      .play()
      .then(() => setFading(false))
      .catch(() => setState("ended"));
  };

  return (
    <div
      className={cn("relative overflow-hidden", className)}
    >
      <video
        ref={ref}
        muted
        playsInline
        preload="none"
        poster={still}
        aria-label={label}
        onEnded={onEnded}
        onTimeUpdate={onTime}
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-500",
          fading ? "opacity-0" : "opacity-100",
        )}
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
