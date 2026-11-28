"use client";

import { useSpringTilt } from "@/components/fx/useSpringTilt";
import type { Photo } from "@/lib/photo";
import { photoSrcSet } from "@/lib/photo";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRef, useState } from "react";

export type Band = {
  id: string;
  label: string;
  /** One line on what this band shows, read out when it is picked. */
  note: string;
  photo: Photo;
  alt: string;
};

/**
 * The home page's focal object: one PhenoCam frame from Almora in three
 * bands, laid out as an exploded stack in perspective. The plates spread as
 * the hero scrolls away (a CSS view timeline on a registered --spread), lean
 * toward the pointer on a spring, and a band can be lifted out of the stack
 * with the switch underneath. At rest, and under reduced motion, it is a
 * still stack.
 */
export default function BandStack({
  bands,
  portrait,
  href,
  caption,
}: {
  bands: Band[];
  portrait: Photo;
  href: string;
  caption: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  useSpringTilt(stageRef, { max: 5, asVariables: true });

  const current = bands.find((band) => band.id === active);
  // Bottom plate first in the DOM, so the top plate paints last.
  const order = [...bands].reverse();

  return (
    <figure className="band-figure relative isolate mx-auto w-full max-w-[640px]">
      <div
        ref={stageRef}
        className="band-stage relative aspect-[1/0.92] w-full select-none"
      >
        <div className="band-stack preserve-3d absolute inset-0">
          {order.map((band, level) => {
            const lifted = active === band.id;
            const dimmed = active !== null && !lifted;
            return (
              <div
                key={band.id}
                className={cn(
                  "band-plate absolute",
                  lifted && "is-lifted",
                  dimmed && "is-dimmed",
                )}
                style={{ "--level": level } as React.CSSProperties}
              >
                <img
                  src={band.photo.src}
                  srcSet={photoSrcSet(band.photo) || undefined}
                  sizes="(min-width: 1024px) 520px, 86vw"
                  width={band.photo.width}
                  height={band.photo.height}
                  alt={band.alt}
                  draggable={false}
                  decoding="async"
                  {...(level === bands.length - 1
                    ? { fetchPriority: "high" as const }
                    : { loading: "eager" as const })}
                  className="size-full rounded-[14px] object-cover"
                  style={
                    band.photo.blur
                      ? {
                          backgroundImage: `url(${band.photo.blur})`,
                          backgroundSize: "cover",
                        }
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Band labels sit in the flat front plane, level with their plate. */}
        <ol className="pointer-events-none absolute inset-y-0 right-0 hidden w-[34%] sm:block">
          {bands.map((band, index) => (
            <li
              key={band.id}
              className={cn(
                "band-label absolute right-0 flex items-center gap-2 transition-opacity duration-300",
                active !== null && active !== band.id && "opacity-45",
              )}
              style={
                { "--level": bands.length - 1 - index } as React.CSSProperties
              }
            >
              <span className="bg-foreground/25 h-px w-8" aria-hidden />
              <span className="glass rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap">
                {band.label}
              </span>
            </li>
          ))}
        </ol>

        {/* The person behind the frames, in the front plane. */}
        <Link
          href="/contact"
          className="glass press absolute bottom-[3%] left-0 z-10 flex items-center gap-3 rounded-[16px] py-2 pr-4 pl-2 sm:left-[2%]"
        >
          <img
            src={portrait.src}
            srcSet={photoSrcSet(portrait) || undefined}
            sizes="48px"
            alt=""
            width={48}
            height={48}
            className="size-11 rounded-[11px] object-cover"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Dr. Akash Kumar</span>
            <span className="text-muted-foreground text-xs">
              IIT Roorkee, Uttarakhand
            </span>
          </span>
        </Link>
      </div>

      <figcaption className="mt-4 flex flex-col gap-3 sm:mt-2 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Lift a band out of the stack"
          className="glass liquid flex w-fit items-center gap-0.5 rounded-full p-1"
        >
          {bands.map((band) => (
            <button
              key={band.id}
              type="button"
              aria-pressed={active === band.id}
              onClick={() => setActive(active === band.id ? null : band.id)}
              className={cn(
                "press h-8 rounded-full px-3 text-[13px] font-medium transition-colors",
                active === band.id
                  ? "bg-foreground text-background"
                  : "text-foreground/75 hover:text-foreground hover:bg-foreground/[0.06]",
              )}
            >
              {band.label}
            </button>
          ))}
        </div>
        <p className="mono-label max-w-[38ch]" aria-live="polite">
          {current ? (
            current.note
          ) : (
            <Link
              href={href}
              className="hover:text-foreground underline decoration-current/30 underline-offset-4 transition-colors"
            >
              {caption}
            </Link>
          )}
        </p>
      </figcaption>
    </figure>
  );
}
