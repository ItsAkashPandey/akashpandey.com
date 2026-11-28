"use client";

import {
  isPhotoLoaded,
  markPhotoLoaded,
  photoAttributes,
} from "@/lib/browser-image-cache";
import type { Photo } from "@/lib/photo";
import { cn } from "@/lib/utils";
import { useState } from "react";
import ImageLightbox from "./ImageLightbox";

const SIZES = "(min-width: 1152px) 368px, (min-width: 640px) 33vw, 50vw";

function GridPhoto({
  photo,
  alt,
  index,
  onOpen,
}: {
  photo: Photo;
  alt: string;
  index: number;
  onOpen: (index: number) => void;
}) {
  const [loaded, setLoaded] = useState(() => isPhotoLoaded(photo));
  const attributes = photoAttributes(photo, {
    sizes: SIZES,
    width: 640,
    height: 480,
    quality: 80,
  });
  const onLoad = () => {
    markPhotoLoaded(photo);
    setLoaded(true);
  };

  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      className="photo-tile group bg-muted relative block w-full overflow-hidden rounded-[16px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--ring))]"
      style={{
        aspectRatio:
          photo.width && photo.height
            ? `${photo.width} / ${photo.height}`
            : "4 / 3",
      }}
    >
      {photo.blur && (
        <span
          aria-hidden
          className="absolute inset-0 scale-110 bg-cover bg-center blur-lg"
          style={{ backgroundImage: `url("${photo.blur}")` }}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files from the image pipeline */}
      <img
        ref={(node) => {
          if (node?.complete && node.naturalWidth > 0 && !loaded) onLoad();
        }}
        src={attributes.src}
        srcSet={attributes.srcSet}
        sizes={attributes.sizes}
        width={photo.width}
        height={photo.height}
        alt={alt}
        // The page's cover photo is the one to wait for; these follow it.
        loading="lazy"
        decoding="async"
        onLoad={onLoad}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.03]",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </button>
  );
}

/**
 * Deals the photos into columns, each to whichever column is shortest so
 * far. Reading across the grid then follows the photos' order (row by row),
 * unlike CSS columns, which run down one column before starting the next.
 */
function dealColumns(photos: Photo[], count: number) {
  const columns: { index: number; photo: Photo }[][] = Array.from(
    { length: count },
    () => [],
  );
  const heights = new Array(count).fill(0);
  photos.forEach((photo, index) => {
    const ratio =
      photo.width && photo.height ? photo.height / photo.width : 0.75;
    let target = 0;
    for (let c = 1; c < count; c += 1)
      if (heights[c] < heights[target] - 0.01) target = c;
    columns[target].push({ index, photo });
    heights[target] += ratio;
  });
  return columns;
}

/** Every photo of an activity, as a masonry grid that opens the lightbox. */
export default function PhotoGrid({
  photos,
  alt,
}: {
  photos: Photo[];
  alt: string;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!photos.length) return null;

  // Two columns on phones, three from 640px; both are dealt the same way so
  // the order reads left to right at either size.
  const layouts = [
    { count: 2, className: "flex gap-3 sm:hidden" },
    { count: 3, className: "hidden gap-3 sm:flex" },
  ];

  return (
    <>
      <div className="photo-grid">
        {layouts.map((layout) => (
          <div key={layout.count} className={layout.className}>
            {dealColumns(photos, layout.count).map((column, columnIndex) => (
              <div
                key={columnIndex}
                className="flex min-w-0 flex-1 flex-col gap-3"
              >
                {column.map(({ photo, index }) => (
                  <GridPhoto
                    key={photo.src}
                    photo={photo}
                    alt={`${alt}, photo ${index + 1} of ${photos.length}`}
                    index={index}
                    onOpen={setLightboxIndex}
                  />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {lightboxIndex !== null && (
        <ImageLightbox
          photos={photos}
          alt={alt}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
