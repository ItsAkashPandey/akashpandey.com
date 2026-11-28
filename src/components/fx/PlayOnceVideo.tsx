"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import { cn } from "@/lib/utils";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * A short clip that plays once when it scrolls into view and holds on its
 * last frame: a still of that frame sits on top when it ends, so the stop is
 * invisible. Muted, inline, fetched only when it starts. Reduced motion
 * and Save-Data get the still. A small control pauses, plays or replays it.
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
          if (entry.intersectionRatio > 0.5 && !startedRef.current) {
            startedRef.current = true;
            setState("playing");
            video.play().catch(() => setState("ended"));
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

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (state === "playing") {
      video.pause();
      setState("paused");
    } else {
      if (state === "ended") video.currentTime = 0;
      video
        .play()
        .then(() => setState("playing"))
        .catch(() => setState("ended"));
    }
  };

  const Icon =
    state === "playing" ? Pause : state === "ended" ? RotateCcw : Play;
  const action =
    state === "playing" ? "Pause" : state === "ended" ? "Replay" : "Play";

  return (
    <div className={cn("relative overflow-hidden", className)}>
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
      <button
        type="button"
        onClick={toggle}
        aria-label={`${action} the clip: ${label}`}
        className="glass press hit absolute right-3 bottom-3 z-10 grid size-9 place-items-center rounded-[10px]"
      >
        <Icon className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
