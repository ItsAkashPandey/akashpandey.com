/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */
import type { Photo } from "@/lib/photo";
import { photoSrcSet } from "@/lib/photo";
import Link from "next/link";
import type { CSSProperties } from "react";

export type WallPhoto = {
  photo: Photo;
  href: string;
  label: string;
  alt: string;
};

/**
 * A wall of field photos in four columns that drift at different rates as
 * the page scrolls past (a CSS view timeline on the wall), so the photos
 * read as layers at different depths. Each photo opens its activity. Still
 * under reduced motion and in browsers without scroll timelines.
 */
export default function PhotoWall({ photos }: { photos: WallPhoto[] }) {
  const columns: WallPhoto[][] = [[], [], [], []];
  photos.forEach((item, index) => columns[index % 4].push(item));

  return (
    <div className="photo-wall relative h-[440px] overflow-hidden rounded-[28px] sm:h-[600px]">
      <div className="grid h-full grid-cols-2 gap-3 sm:grid-cols-4">
        {columns.map((column, columnIndex) => (
          <div
            key={columnIndex}
            className="wall-column flex flex-col gap-3"
            style={
              {
                "--rate": [0.6, -0.35, 0.9, -0.15][columnIndex],
              } as CSSProperties
            }
          >
            {column.map((item, index) => (
              <Link
                key={item.photo.src}
                href={item.href}
                className="group bg-muted relative block overflow-hidden rounded-[18px] focus-visible:outline-offset-[-3px]"
                style={{
                  aspectRatio:
                    index % 2 === columnIndex % 2 ? "4 / 5" : "4 / 3",
                }}
              >
                <img
                  src={item.photo.src}
                  srcSet={photoSrcSet(item.photo) || undefined}
                  sizes="(min-width: 640px) 25vw, 50vw"
                  alt={item.alt}
                  loading={columnIndex < 2 && index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  width={item.photo.width}
                  height={item.photo.height}
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  style={
                    item.photo.blur
                      ? {
                          backgroundImage: `url(${item.photo.blur})`,
                          backgroundSize: "cover",
                        }
                      : undefined
                  }
                />
                <span className="glass-dark absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-full px-2.5 py-1 text-[11px] font-medium transition-[opacity,translate] duration-200 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
