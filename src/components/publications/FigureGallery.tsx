"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import TiltFrame from "@/components/fx/TiltFrame";
import ImageLightbox from "@/components/ImageLightbox";
import type { PublicationMediaItem } from "@/components/PublicationsWithSearch";
import { photoSrcSet } from "@/lib/photo";
import { cn } from "@/lib/utils";
import { Maximize2 } from "lucide-react";
import { useState } from "react";

/**
 * A paper's figures at reading size: each in a white mount that rises into
 * place as it scrolls in and leans toward the pointer. Clicking opens the
 * full-resolution image in the lightbox.
 */
export default function FigureGallery({
  media,
  title,
}: {
  media: PublicationMediaItem[];
  title: string;
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className={cn("grid gap-6", media.length > 1 && "md:grid-cols-2")}>
        {media.map((item, index) => (
          <figure key={item.photo.src} className="pop flex flex-col gap-3">
            <TiltFrame max={4}>
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={`Open ${item.label} full size`}
                className="group relative block w-full overflow-hidden rounded-[24px] bg-white p-3 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-3)] sm:p-4"
              >
                <img
                  src={item.photo.src}
                  srcSet={photoSrcSet(item.photo) || undefined}
                  sizes="(min-width: 768px) 560px, 92vw"
                  width={item.photo.width}
                  height={item.photo.height}
                  alt={item.alt}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="block h-auto w-full rounded-[14px]"
                />
                <span className="glass absolute top-5 right-5 grid size-9 place-items-center rounded-[10px] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Maximize2 className="size-4" aria-hidden />
                </span>
              </button>
            </TiltFrame>
            <figcaption className="mono-label px-1">{item.label}</figcaption>
          </figure>
        ))}
      </div>
      {open !== null && (
        <ImageLightbox
          photos={media.map((item) => item.full)}
          alt={title}
          currentIndex={open}
          onClose={() => setOpen(null)}
          onNavigate={setOpen}
        />
      )}
    </>
  );
}
