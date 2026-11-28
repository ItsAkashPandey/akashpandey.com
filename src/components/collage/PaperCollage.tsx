"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import type { Photo } from "@/lib/photo";
import { photoSrcSet } from "@/lib/photo";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * A paper-collage explainer, built as an HTML scene: a pastel paper ground
 * with a faint grid inside the frame, torn strips whose letters type on,
 * real photos cut out as stickers with a white border and a strip of tape,
 * and marker doodles that draw themselves. Pieces land with a small
 * overshoot at 12fps (`steps()`), so the paper moves like stop motion while
 * the page around it stays smooth. Scenes push up like the next page of a
 * scrapbook.
 *
 * The scene follows the reader's scroll (one step per scene), and the step
 * list beside it is the same thing as buttons. Under reduced motion every
 * piece rests in place and scenes swap without movement.
 */

type Place = {
  /** Position and width in % of the frame, desktop. */
  x: number;
  y: number;
  w?: number;
  rotate?: number;
  /** Optional phone placement (the frame turns portrait under 640px). */
  m?: { x: number; y: number; w?: number; rotate?: number };
  z?: number;
};

export type CollagePiece = Place &
  (
    | { kind: "strip"; text: string; size?: "lg" | "md" | "sm" }
    | {
        kind: "sticker";
        photo: Photo;
        alt: string;
        tape?: "top" | "corner";
        aspect?: number;
      }
    | { kind: "doodle"; shape: "arrow" | "loop" | "underline" | "star" }
    | { kind: "cutout"; src: string; alt: string }
    | { kind: "note"; text: string }
    | { kind: "curve"; labels?: boolean }
    | { kind: "dots"; count: number; text: string }
  );

export type CollageScene = {
  id: string;
  /** The step title, also read out when the scene changes. */
  title: string;
  body: string;
  paper: string;
  pieces: CollagePiece[];
};

function pieceStyle(piece: CollagePiece, index: number): CSSProperties {
  const m = piece.m ?? piece;
  return {
    "--x": `${piece.x}%`,
    "--y": `${piece.y}%`,
    "--w": piece.w !== undefined ? `${piece.w}%` : "auto",
    "--r": `${piece.rotate ?? 0}deg`,
    "--mx": `${m.x}%`,
    "--my": `${m.y}%`,
    "--mw": (m.w ?? piece.w) !== undefined ? `${m.w ?? piece.w}%` : "auto",
    "--mr": `${m.rotate ?? piece.rotate ?? 0}deg`,
    "--i": index,
    zIndex: piece.z ?? index + 1,
  } as CSSProperties;
}

function useTyped(text: string, active: boolean) {
  const [count, setCount] = useState(text.length);
  useEffect(() => {
    if (!active) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let n = 0;
    // About 30 letters a second, after the strip itself has landed.
    let timer = window.setTimeout(function tick() {
      n += 1;
      setCount(n);
      if (n < text.length) timer = window.setTimeout(tick, 34);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [text, active]);
  return count;
}

function Strip({
  text,
  size = "md",
  active,
}: {
  text: string;
  size?: "lg" | "md" | "sm";
  active: boolean;
}) {
  const count = useTyped(text, active);
  return (
    <span className={cn("collage-strip", `collage-strip--${size}`)}>
      <span>{text.slice(0, count)}</span>
      <span className="opacity-0">{text.slice(count)}</span>
    </span>
  );
}

const DOODLES = {
  arrow: {
    viewBox: "0 0 120 60",
    d: "M6 46 C 34 10, 72 6, 106 22 M92 10 L108 23 L90 32",
  },
  loop: {
    viewBox: "0 0 140 90",
    d: "M70 8 C 18 6, 6 46, 34 70 C 62 92, 128 80, 132 46 C 136 14, 96 4, 62 12",
  },
  underline: { viewBox: "0 0 160 24", d: "M4 16 C 40 6, 90 22, 156 8" },
  star: {
    viewBox: "0 0 60 60",
    d: "M30 6 L36 24 L54 24 L40 35 L45 53 L30 42 L15 53 L20 35 L6 24 L24 24 Z",
  },
} as const;

function SeasonCurve({ labels = true }: { labels?: boolean }) {
  // An illustrative wheat season: green-up, peak, senescence.
  const d =
    "M10 150 C 60 150, 80 148, 110 128 C 140 104, 160 40, 200 34 C 236 30, 250 40, 272 70 C 292 100, 304 140, 330 148 L 350 150";
  return (
    <span className="collage-card block">
      <svg viewBox="0 0 360 180" className="block w-full" aria-hidden>
        <path
          d="M10 160 H350"
          className="stroke-[rgb(30_36_48/0.25)]"
          strokeWidth="1"
        />
        {[...Array(18)].map((_, i) => {
          const x = 14 + i * 19;
          const t = (x - 10) / 340;
          const y =
            150 -
            116 *
              (1 / (1 + Math.exp(-14 * (t - 0.36))) -
                1 / (1 + Math.exp(-14 * (t - 0.8))));
          return (
            <circle
              key={x}
              cx={x}
              cy={y + ((i * 37) % 9) - 4}
              r="2.6"
              className="collage-dot fill-[rgb(30_36_48/0.55)]"
              style={{ "--d": i } as CSSProperties}
            />
          );
        })}
        <path
          d={d}
          pathLength={1}
          className="collage-draw fill-none stroke-[#1f8a57]"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {labels && (
          <g
            className="collage-tags"
            fontSize="13"
            fontFamily="var(--font-mono)"
          >
            <text x="86" y="176" className="fill-[rgb(30_36_48/0.8)]">
              green-up
            </text>
            <text x="180" y="22" className="fill-[rgb(30_36_48/0.8)]">
              peak
            </text>
            <text x="262" y="176" className="fill-[rgb(30_36_48/0.8)]">
              senescence
            </text>
          </g>
        )}
      </svg>
      <span className="collage-tag">illustrative</span>
    </span>
  );
}

function Piece({ piece, active }: { piece: CollagePiece; active: boolean }) {
  switch (piece.kind) {
    case "strip":
      return <Strip text={piece.text} size={piece.size} active={active} />;
    case "sticker":
      return (
        <span className="collage-sticker block">
          <img
            src={piece.photo.src}
            srcSet={photoSrcSet(piece.photo) || undefined}
            sizes="(min-width: 1024px) 320px, 45vw"
            alt={piece.alt}
            loading="lazy"
            decoding="async"
            width={piece.photo.width}
            height={piece.photo.height}
            className="block w-full object-cover"
            style={{ aspectRatio: piece.aspect ?? 4 / 3 }}
          />
          {piece.tape && (
            <span
              aria-hidden
              className={cn(
                "collage-tape",
                piece.tape === "corner" && "collage-tape--corner",
              )}
            />
          )}
        </span>
      );
    case "doodle": {
      const doodle = DOODLES[piece.shape];
      return (
        <svg
          viewBox={doodle.viewBox}
          className="collage-doodle block w-full"
          aria-hidden
        >
          <path
            d={doodle.d}
            pathLength={1}
            className="collage-draw fill-none"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    case "note":
      return <span className="collage-note">{piece.text}</span>;
    case "cutout":
      return (
        <img
          src={piece.src}
          alt={piece.alt}
          loading="lazy"
          decoding="async"
          className="collage-cutout block h-auto w-full"
        />
      );
    case "curve":
      return <SeasonCurve labels={piece.labels} />;
    case "dots":
      return (
        <span className="collage-card collage-card--dots">
          <span className="grid grid-cols-6 gap-1.5" aria-hidden>
            {[...Array(piece.count)].map((_, i) => (
              <span
                key={i}
                className="collage-chip"
                style={
                  {
                    "--d": i,
                    "--g": 0.25 + ((i * 7) % 10) / 13,
                  } as CSSProperties
                }
              />
            ))}
          </span>
          <span className="collage-note mt-2 block">{piece.text}</span>
        </span>
      );
  }
}

export default function PaperCollage({
  scenes,
  heading,
  intro,
  id,
}: {
  scenes: CollageScene[];
  heading: string;
  intro?: string;
  id: string;
}) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.step);
          setActive(index);
          setSeen((prev) =>
            prev.has(index) ? prev : new Set(prev).add(index),
          );
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepsRef.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) => {
    const node = stepsRef.current[index];
    if (!node) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top =
      node.getBoundingClientRect().top +
      window.scrollY -
      window.innerHeight * 0.42;
    window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
    setActive(index);
    setSeen((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));
  };

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="collage-section relative"
      style={{ "--scenes": scenes.length } as CSSProperties}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.5fr)] lg:gap-12">
        <div className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--header-h)+48px)] lg:self-start">
          <div className="flex flex-col gap-3">
            <h2 id={`${id}-heading`} className="section-title">
              {heading}
            </h2>
            {intro && (
              <p className="text-muted-foreground max-w-[44ch]">{intro}</p>
            )}
          </div>
          <ol className="flex flex-col gap-1">
            {scenes.map((scene, index) => (
              <li key={scene.id}>
                <button
                  type="button"
                  aria-current={active === index ? "step" : undefined}
                  onClick={() => goTo(index)}
                  className={cn(
                    "press group flex w-full gap-4 rounded-[14px] px-3 py-3 text-left transition-colors duration-200",
                    active === index
                      ? "bg-foreground/[0.05]"
                      : "hover:bg-foreground/[0.03]",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 font-mono text-xs tabular-nums transition-colors",
                      active === index
                        ? "text-[hsl(var(--accent-ink))]"
                        : "text-muted-foreground",
                    )}
                  >
                    {index + 1}/{scenes.length}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span
                      className={cn(
                        "font-medium transition-colors",
                        active === index
                          ? "text-foreground"
                          : "text-foreground/70",
                      )}
                    >
                      {scene.title}
                    </span>
                    <span
                      className={cn(
                        "collage-step-body text-muted-foreground text-sm leading-relaxed",
                        active === index && "is-open",
                      )}
                    >
                      <span>{scene.body}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="sr-only" aria-live="polite">
            {`Scene ${active + 1} of ${scenes.length}: ${scenes[active].title}`}
          </p>
        </div>

        <div className="collage-track relative">
          <div className="collage-sticky">
            <div className="collage-frame" aria-hidden>
              {scenes.map((scene, index) => (
                <div
                  key={scene.id}
                  className="collage-scene"
                  data-state={
                    index === active ? "on" : index < active ? "past" : "next"
                  }
                  style={{ "--paper": scene.paper } as CSSProperties}
                >
                  {seen.has(index) &&
                    scene.pieces.map((piece, pieceIndex) => (
                      <div
                        key={pieceIndex}
                        className={cn(
                          "collage-piece",
                          `collage-piece--${piece.kind}`,
                        )}
                        style={pieceStyle(piece, pieceIndex)}
                      >
                        <Piece piece={piece} active={index === active} />
                      </div>
                    ))}
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed lg:hidden">
              <span className="font-medium">{scenes[active].title}.</span>{" "}
              <span className="text-muted-foreground">
                {scenes[active].body}
              </span>
            </p>
          </div>
          {/* Scroll markers: each holds the scene in place for a stretch. */}
          <div className="collage-steps" aria-hidden>
            {scenes.map((scene, index) => (
              <div
                key={scene.id}
                ref={(node) => {
                  stepsRef.current[index] = node;
                }}
                data-step={index}
                className="collage-step"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
