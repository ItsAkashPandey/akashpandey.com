"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs */

import { lightboxSlide } from "@/lib/browser-image-cache";
import { photoVariants, type Photo } from "@/lib/photo";
import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

interface ImageLightboxProps {
  photos: Photo[];
  /** What the images show, for the title and their alt text. */
  alt?: string;
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

/** How far a finger has to travel sideways to turn the page. */
const SWIPE = 48;

const ARROW =
  "press bg-background/85 text-foreground hover:bg-background absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14),var(--e-2)] backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--ring))]";

/**
 * A photo in a card over the dimmed page, with its title above and the rest
 * of the set along the bottom. A press outside, the cross or Escape closes
 * it; arrows, keys and swipes move through the set.
 */
export default function ImageLightbox({
  photos,
  alt = "Image",
  currentIndex,
  onClose,
  onNavigate,
}: ImageLightboxProps) {
  const total = photos.length;
  const slides = useMemo(
    () =>
      photos.map((photo, index) =>
        lightboxSlide(
          photo,
          total > 1 ? `${alt}, ${index + 1} of ${total}` : alt,
        ),
      ),
    [alt, photos, total],
  );
  const stripRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const [loadedSrc, setLoadedSrc] = useState("");

  const go = (step: number) => {
    if (total > 1) onNavigate((currentIndex + step + total) % total);
  };

  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[currentIndex] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2,
    });
  }, [currentIndex]);

  const photo = photos[currentIndex];
  const slide = slides[currentIndex];
  if (!photo || !slide) return null;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-[80] bg-[rgb(8_10_14/0.55)] backdrop-blur-md duration-200" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") go(1);
            else if (event.key === "ArrowLeft") go(-1);
          }}
          className="bg-card data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 fixed inset-0 z-[81] m-auto flex h-[min(34rem,66dvh)] sm:h-[min(46rem,82dvh)] w-[min(64rem,92vw)] flex-col overflow-hidden rounded-[26px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14),0_40px_100px_rgb(0_0_0/0.4)] duration-200 focus:outline-none motion-reduce:animate-none"
        >
          <div className="flex shrink-0 items-center gap-4 py-3 pr-3 pl-5">
            <Dialog.Title className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.01em]">
              {alt}
            </Dialog.Title>
            {total > 1 && (
              <span className="text-muted-foreground font-mono text-[13px] tabular-nums">
                {currentIndex + 1} / {total}
              </span>
            )}
            <Dialog.Close
              aria-label="Close"
              className="press hover:bg-foreground/[0.07] grid size-10 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[hsl(var(--ring))]"
            >
              <X className="size-[18px]" aria-hidden />
            </Dialog.Close>
          </div>

          <div
            className="bg-muted relative min-h-0 flex-1 touch-pan-y overflow-hidden"
            onTouchStart={(event) => {
              const touch = event.touches[0];
              touchRef.current = { x: touch.clientX, y: touch.clientY };
            }}
            onTouchEnd={(event) => {
              const start = touchRef.current;
              touchRef.current = null;
              if (!start) return;
              const touch = event.changedTouches[0];
              const dx = touch.clientX - start.x;
              const dy = touch.clientY - start.y;
              if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy))
                go(dx < 0 ? 1 : -1);
            }}
          >
            {/* The photo itself, blurred, fills the space around it. */}
            {photo.blur && (
              <span
                aria-hidden
                className="absolute inset-0 scale-125 bg-cover bg-center opacity-60 blur-2xl"
                style={{ backgroundImage: `url("${photo.blur}")` }}
              />
            )}
            <img
              key={slide.src}
              src={slide.src}
              srcSet={
                "srcSet" in slide && slide.srcSet
                  ? slide.srcSet
                      .map((item) => `${item.src} ${item.width}w`)
                      .join(", ")
                  : undefined
              }
              sizes="(min-width: 1100px) 1024px, 92vw"
              alt={slide.alt}
              draggable={false}
              onLoad={() => setLoadedSrc(slide.src)}
              className={cn(
                "absolute inset-0 size-full object-contain p-2 transition-opacity duration-300 sm:p-4",
                loadedSrc === slide.src ? "opacity-100" : "opacity-0",
              )}
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => go(-1)}
                  className={cn(ARROW, "left-3")}
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => go(1)}
                  className={cn(ARROW, "right-3")}
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </>
            )}
          </div>

          {total > 1 && (
            <div
              ref={stripRef}
              className="relative flex shrink-0 gap-2 overflow-x-auto p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {photos.map((item, index) => (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  aria-label={`Photo ${index + 1}`}
                  aria-current={index === currentIndex ? "true" : undefined}
                  onClick={() => onNavigate(index)}
                  className={cn(
                    "bg-muted h-14 w-[4.6rem] shrink-0 overflow-hidden rounded-[10px] transition-opacity focus-visible:outline-2 focus-visible:outline-[hsl(var(--ring))]",
                    index === currentIndex
                      ? "shadow-[0_0_0_2px_hsl(var(--card)),0_0_0_4px_hsl(var(--accent-ink))]"
                      : "opacity-55 hover:opacity-100",
                  )}
                >
                  <img
                    src={photoVariants(item)[0]?.src ?? item.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
