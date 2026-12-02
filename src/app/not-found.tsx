/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */
import Icon3D from "@/components/fx/Icon3D";
import NotFoundActions from "@/components/NotFoundActions";
import { photoSrcSet } from "@/lib/photo";
import { getPhoto } from "@/lib/photos";
import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties } from "react";

export const metadata: Metadata = { title: "Page not found" };

const piece = (
  x: number,
  y: number,
  rotate: number,
  i: number,
  w?: number,
  m: { x: number; y: number; w?: number } = { x, y, w },
) =>
  ({
    "--x": `${x}%`,
    "--y": `${y}%`,
    "--w": w ? `${w}%` : "auto",
    "--r": `${rotate}deg`,
    "--mx": `${m.x}%`,
    "--my": `${m.y}%`,
    "--mw": m.w ? `${m.w}%` : "auto",
    "--mr": `${rotate}deg`,
    "--i": i,
  }) as CSSProperties;

export default function NotFound() {
  const photo = getPhoto("/Almora_Phenocam_Installation/12.webp", false);
  return (
    <article className="page-shell">
      <section className="grid items-center gap-10 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:py-16">
        <div className="flex flex-col items-start gap-5">
          <p className="font-mono text-sm text-[hsl(var(--accent-ink))]">404</p>
          <h1 className="title">page not found.</h1>
          <p className="text-muted-foreground max-w-[46ch] text-lg leading-relaxed">
            The link may be old, or the page may have moved. Activities and
            papers have permanent addresses now, so the list pages are a good
            place to look.
          </p>
          <NotFoundActions />
          <p className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link
              href="/activities"
              className="hover:text-foreground underline underline-offset-4"
            >
              Activities
            </Link>
            <Link
              href="/publications"
              className="hover:text-foreground underline underline-offset-4"
            >
              Publications
            </Link>
            <Link
              href="/contact"
              className="hover:text-foreground underline underline-offset-4"
            >
              Contact
            </Link>
          </p>
        </div>

        <div className="collage-frame" aria-hidden>
          <div
            className="collage-scene"
            data-state="on"
            style={{ "--paper": "#d9e5f3" } as CSSProperties}
          >
            <div className="collage-piece" style={piece(10, 12, -3, 0, 44, { x: 6, y: 8, w: 62 })}>
              <span className="collage-sticker block">
                <img
                  src={photo.src}
                  srcSet={photoSrcSet(photo) || undefined}
                  sizes="(min-width: 1024px) 260px, 60vw"
                  alt=""
                  // Next sends this page along with every other one; a lazy
                  // image is not preloaded there.
                  loading="lazy"
                  className="block aspect-[4/3] w-full object-cover"
                />
                <span className="collage-tape" />
              </span>
            </div>
            <div className="collage-piece" style={piece(58, 12, 0, 1, undefined, { x: 52, y: 40 })}>
              <Icon3D name="globe" size={150} tilt={false} />
            </div>
            <div className="collage-piece" style={piece(12, 70, -2, 2, undefined, { x: 6, y: 76 })}>
              <span className="collage-strip collage-strip--lg">
                not on this map
              </span>
            </div>
            <div className="collage-piece" style={piece(46, 62, 2, 3, undefined, { x: 8, y: 90 })}>
              <span className="collage-strip collage-strip--sm">
                0 results for this address
              </span>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
