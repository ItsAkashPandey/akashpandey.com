"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import type { Photo } from "@/lib/photo";
import { photoSrcSet } from "@/lib/photo";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type ReelItem = {
  slug: string;
  name: string;
  date: string;
  dateLabel: string;
  location: string;
  photo: Photo;
  fieldwork: boolean;
};

/**
 * A native horizontal scroller of recent activities. Each photo pans a
 * little inside its frame as the card crosses the track (a CSS inline view
 * timeline), the mouse wheel moves it sideways until either end, a mouse
 * drag coasts, and the buttons only start a scroll: where it settles is read
 * back from the scroll position.
 */
export default function ActivityReel({ items }: { items: ReelItem[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  const read = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.children] as HTMLElement[];
    const left = track.scrollLeft;
    let best = 0;
    let bestDistance = Infinity;
    cards.forEach((card, i) => {
      const distance = Math.abs(card.offsetLeft - track.offsetLeft - left - 0);
      if (distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    });
    setIndex(best);
    setEdges({
      start: left <= 4,
      end: left + track.clientWidth >= track.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    read();
    let timer = 0;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(read, 120);
    };
    const supportsEnd = "onscrollend" in window;
    track.addEventListener(
      supportsEnd ? "scrollend" : "scroll",
      supportsEnd ? read : onScroll,
    );

    // Wheel: vertical wheel moves the reel sideways while it can still move.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const atStart = track.scrollLeft <= 0 && event.deltaY < 0;
      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 1 &&
        event.deltaY > 0;
      if (atStart || atEnd) return;
      event.preventDefault();
      track.scrollBy({ left: event.deltaY, behavior: "instant" });
    };
    track.addEventListener("wheel", onWheel, { passive: false });

    // Mouse drag with a short coast. Touch keeps the native scroller.
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let raf = 0;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      down = true;
      moved = false;
      startX = lastX = event.clientX;
      startLeft = track.scrollLeft;
      lastT = performance.now();
      cancelAnimationFrame(raf);
    };
    const onMove = (event: PointerEvent) => {
      if (!down) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        track.classList.add("dragging");
        track.setPointerCapture(event.pointerId);
      }
      if (!moved) return;
      const now = performance.now();
      velocity = (event.clientX - lastX) / Math.max(1, now - lastT);
      lastX = event.clientX;
      lastT = now;
      track.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (!moved) return;
      let v = velocity * 16;
      const coast = () => {
        v *= 0.92;
        track.scrollLeft -= v;
        if (Math.abs(v) > 0.4) raf = requestAnimationFrame(coast);
        else {
          track.classList.remove("dragging");
          read();
        }
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        track.classList.remove("dragging");
        read();
      } else raf = requestAnimationFrame(coast);
    };
    // A drag must not also open the card it started on.
    const onClick = (event: MouseEvent) => {
      if (moved) {
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      }
    };
    track.addEventListener("pointerdown", onDown);
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", onUp);
    track.addEventListener("pointercancel", onUp);
    track.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      track.removeEventListener(
        supportsEnd ? "scrollend" : "scroll",
        supportsEnd ? read : onScroll,
      );
      track.removeEventListener("wheel", onWheel);
      track.removeEventListener("pointerdown", onDown);
      track.removeEventListener("pointermove", onMove);
      track.removeEventListener("pointerup", onUp);
      track.removeEventListener("pointercancel", onUp);
      track.removeEventListener("click", onClick, true);
    };
  }, [read]);

  const go = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.children[0] as HTMLElement | undefined;
    if (!track || !card) return;
    const step = card.offsetWidth + 16;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * step,
      behavior: smooth ? "smooth" : "instant",
    });
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Recent activities"
      className="relative"
    >
      <div className="mb-5 flex items-center justify-end gap-2 sm:absolute sm:-top-16 sm:right-0 sm:mb-0">
        <p className="mono-label mr-2" aria-live="polite">
          {index + 1} / {items.length}
        </p>
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={edges.start}
          aria-label="Previous activities"
          className="press hit bg-card grid size-10 place-items-center rounded-full shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.16),var(--e-1)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={edges.end}
          aria-label="More activities"
          className="press hit bg-card grid size-10 place-items-center rounded-full shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.16),var(--e-1)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <ul
        ref={trackRef}
        className="track -mx-[var(--gutter)] pb-6 sm:pb-8"
        style={{ cursor: "grab" }}
      >
        {items.map((item, i) => (
          <li
            key={item.slug}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
            className="w-[78vw] max-w-[340px] sm:w-[340px]"
          >
            <Link
              href={`/activities/${item.slug}`}
              className="group block rounded-[24px] focus-visible:outline-offset-4"
              draggable={false}
            >
              <div className="reel-frame bg-muted relative aspect-[4/5] overflow-hidden rounded-[24px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-2)]">
                <img
                  src={item.photo.src}
                  srcSet={photoSrcSet(item.photo) || undefined}
                  sizes="340px"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  width={item.photo.width}
                  height={item.photo.height}
                  className="reel-img absolute inset-y-0 -left-[9%] h-full w-[118%] max-w-none object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  style={
                    item.photo.blur
                      ? {
                          backgroundImage: `url(${item.photo.blur})`,
                          backgroundSize: "cover",
                        }
                      : undefined
                  }
                />
                <span className="glass-dark absolute top-3 left-3 rounded-full px-2.5 py-1 font-mono text-[11px]">
                  <time dateTime={item.date}>{item.dateLabel}</time>
                </span>
                {item.fieldwork && (
                  <span className="glass-dark absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-medium">
                    Fieldwork
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-col gap-1 px-1">
                <h3
                  className={cn(
                    "line-clamp-2 text-[17px] leading-snug font-semibold tracking-[-0.015em] transition-colors",
                    "group-hover:text-[hsl(var(--accent-ink))]",
                  )}
                >
                  {item.name}
                </h3>
                <p className="text-muted-foreground line-clamp-1 text-sm">
                  {item.location}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
