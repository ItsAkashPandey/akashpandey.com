"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs */

import type { PlaceItem, PlaceStop } from "@/lib/contact-globe";
import { photoSrcSet, photoVariants, type Photo } from "@/lib/photo";
import { focusedStop } from "@/lib/place-focus";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Globe2, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PinPosition, ReliefScene } from "./relief-scene";

const thumb = (photo: Photo) => photoVariants(photo)[0]?.src ?? photo.src;

/** Pins closer than this (px) share one pin. */
const MERGE = 24;

type Shown = { id: string; members: string[]; x: number; y: number };

/**
 * Pins that would overlap become one, led by the selected city or else by
 * whichever comes first on the tour (home leads the lot).
 */
function mergePins(positions: PinPosition[], selected: string): Shown[] {
  const visible = positions
    .filter((position) => position.visible)
    .sort((a, b) => Number(b.id === selected) - Number(a.id === selected));
  const groups: Shown[] = [];
  for (const { id, x, y } of visible) {
    const near = groups.find(
      (group) => Math.hypot(group.x - x, group.y - y) < MERGE,
    );
    if (near) near.members.push(id);
    else groups.push({ id, members: [id], x, y });
  }
  return groups;
}

/**
 * The contact page's globe: every city is a pin, and choosing one, on the
 * globe or from the list, turns to it and shows its photo and what happened
 * there.
 */
export default function ContactGlobe({ stops }: { stops: PlaceStop[] }) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ReliefScene | null>(null);
  const [selected, setSelected] = useState(stops[0].id);
  const [hovered, setHovered] = useState<PlaceItem | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const selectedRef = useRef(selected);
  const lastPositions = useRef<PinPosition[]>([]);

  const stop = stops.find((place) => place.id === selected) ?? stops[0];
  // The place itself, or the activity being pointed at in the list.
  const photo = hovered?.photo ?? stop.cover;

  const choose = useCallback((id: string) => {
    setSelected(id);
    setHovered(null);
    sceneRef.current?.flyTo(id);
  }, []);

  // The pins are moved by hand on every frame, outside React.
  const place = useCallback((positions: PinPosition[]) => {
    lastPositions.current = positions;
    const host = pinsRef.current;
    if (!host) return;
    const shown = new Map(
      mergePins(positions, selectedRef.current).map((pin) => [pin.id, pin]),
    );
    for (const element of host.querySelectorAll<HTMLElement>("[data-id]")) {
      const pin = shown.get(element.dataset.id ?? "");
      element.hidden = !pin;
      if (!pin) continue;
      element.style.transform = `translate(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px)`;
      element.dataset.members = pin.members.join(" ");
      element.dataset.group = String(pin.members.length > 1);
    }
  }, []);

  useEffect(() => {
    const surface = surfaceRef.current;
    const host = hostRef.current;
    if (!surface || !host) return;
    let cancelled = false;
    let scene: ReliefScene | null = null;
    let onScreen = false;
    const cleanups: (() => void)[] = [];

    const linked = focusedStop(stops, window.location.search);
    if (linked) setSelected(linked.id);

    const setActive = () =>
      scene?.setActive(onScreen && document.visibilityState === "visible");

    const start = async () => {
      const { createReliefScene } = await import("./relief-scene");
      if (cancelled) return;
      // A fresh canvas each time: one whose WebGL context was released on
      // unmount can't be drawn on again (React mounts twice in dev).
      const canvas = document.createElement("canvas");
      canvas.className = "block size-full";
      canvas.setAttribute("aria-hidden", "true");
      host.replaceChildren(canvas);
      scene = createReliefScene({
        canvas,
        surface,
        pins: stops.map(({ id, coordinates }) => ({ id, coordinates })),
        dark: document.documentElement.classList.contains("dark"),
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches,
        onFrame: place,
      });
      if (!scene) {
        setFailed(true);
        return;
      }
      sceneRef.current = scene;
      if (linked) scene.flyTo(linked.id, undefined, true);

      const resize = new ResizeObserver(([entry]) => {
        scene?.resize(entry.contentRect.width, entry.contentRect.height);
      });
      resize.observe(canvas);
      cleanups.push(() => resize.disconnect());

      const visible = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        setActive();
      });
      visible.observe(surface);
      cleanups.push(() => visible.disconnect());

      document.addEventListener("visibilitychange", setActive);
      cleanups.push(() =>
        document.removeEventListener("visibilitychange", setActive),
      );

      const theme = new MutationObserver(() =>
        scene?.setDark(document.documentElement.classList.contains("dark")),
      );
      theme.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      cleanups.push(() => theme.disconnect());
      setReady(true);
    };

    // Three.js loads once the globe is close to the screen.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        start().catch((error) => {
          console.error("[globe]", error);
          if (!cancelled) setFailed(true);
        });
      },
      { rootMargin: "240px 0px" },
    );
    near.observe(surface);

    return () => {
      cancelled = true;
      near.disconnect();
      scene?.dispose();
      sceneRef.current = null;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [place, stops]);

  // A new choice can change which pin leads a group.
  useEffect(() => {
    selectedRef.current = selected;
    if (lastPositions.current.length) place(lastPositions.current);
  }, [place, selected]);

  const press = (id: string, element: HTMLElement) => {
    const members = element.dataset.members?.split(" ") ?? [id];
    // Pressing a shared pin again opens it up.
    if (members.length > 1 && id === selected)
      sceneRef.current?.frame(members);
    else choose(id);
  };

  const controls = [
    ["Zoom out", Minus, () => sceneRef.current?.zoomBy(1 / 1.7)],
    ["Show the whole globe", Globe2, () => sceneRef.current?.overview()],
    ["Zoom in", Plus, () => sceneRef.current?.zoomBy(1.7)],
  ] as const;

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-start">
      <div className="mx-auto flex w-full max-w-[44rem] min-w-0 flex-col items-center">
        <div
          ref={surfaceRef}
          data-globe-surface
          className="contact-globe relative aspect-square w-full"
        >
          <div
            aria-hidden
            className={cn(
              "globe-placeholder absolute inset-[4%] rounded-full transition-opacity duration-700",
              ready && !failed && "opacity-0",
            )}
          />
          {failed && (
            <p className="text-muted-foreground absolute inset-0 grid place-items-center p-10 text-center text-sm">
              This browser can&apos;t draw the globe. Every place is in the
              list.
            </p>
          )}
          <div
            ref={hostRef}
            className={cn(
              "absolute inset-0 overflow-hidden rounded-full transition-opacity duration-700",
              ready ? "opacity-100" : "opacity-0",
            )}
          />
          <div
            ref={pinsRef}
            className={cn("absolute inset-0", (!ready || failed) && "hidden")}
          >
            {stops.map((place) => {
              const { cover } = place;
              return (
                <button
                  key={place.id}
                  type="button"
                  hidden
                  // The list beside the globe is the keyboard's way in.
                  tabIndex={-1}
                  data-id={place.id}
                  data-selected={place.id === selected}
                  aria-label={place.city}
                  onClick={(event) => press(place.id, event.currentTarget)}
                  className="globe-pin"
                >
                  <span className="globe-pin-dot" />
                  {place.id === selected && cover && (
                    <span className="globe-pin-photo">
                      <img src={thumb(cover)} alt="" draggable={false} />
                    </span>
                  )}
                  <span className="globe-pin-label">{place.city}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div
          className={cn(
            "mt-3 flex items-center gap-1",
            (!ready || failed) && "invisible",
          )}
        >
          {controls.map(([label, Glyph, run]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={run}
              className="press text-muted-foreground hover:text-foreground hover:bg-foreground/[0.06] grid size-11 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[hsl(var(--ring))]"
            >
              <Glyph className="size-[18px]" aria-hidden />
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <div
          key={stop.id}
          data-place-card
          aria-live="polite"
          className="place-card flex flex-col gap-4"
        >
          {photo && (
            <figure className="flex flex-col gap-2">
              <div className="bg-muted relative aspect-[3/2] overflow-hidden rounded-[22px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-2)]">
                <img
                  key={photo.src}
                  src={photo.src}
                  srcSet={photoSrcSet(photo) || undefined}
                  sizes="(min-width: 1024px) 420px, 92vw"
                  width={photo.width}
                  height={photo.height}
                  alt={hovered?.photo ? hovered.title : stop.city}
                  loading="lazy"
                  decoding="async"
                  className="globe-photo absolute inset-0 size-full object-cover"
                />
              </div>
              {stop.credit && (
                <figcaption className="text-muted-foreground text-xs">
                  Photo:{" "}
                  <a
                    className="underline underline-offset-2"
                    href={stop.credit.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {stop.credit.text}
                  </a>
                </figcaption>
              )}
            </figure>
          )}
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="headline text-[2rem] leading-none sm:text-[2.4rem]">
              {stop.city}
              {stop.country !== "India" && (
                <span className="text-muted-foreground">, {stop.country}</span>
              )}
            </h3>
            {stop.distanceKm > 0 && (
              <span className="text-muted-foreground font-mono text-[13px] tabular-nums">
                {stop.distanceKm.toLocaleString("en-IN")} km from Roorkee
              </span>
            )}
          </div>
          <ul className="place-items -mx-2 flex max-h-[15rem] flex-col overflow-y-auto overscroll-contain">
            {stop.items.map((item) => {
              const show = () => setHovered(item);
              return (
                <li key={`${item.href}-${item.title}`}>
                  <Link
                    href={item.href}
                    onPointerEnter={show}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={show}
                    className="group hover:bg-foreground/[0.05] flex items-center gap-3 rounded-[14px] px-2 py-2 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[hsl(var(--ring))]"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="line-clamp-2 text-[15px] leading-snug font-medium">
                        {item.title}
                      </span>
                      <span className="text-muted-foreground text-[13px]">
                        {item.place}, {item.when}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <ul
          aria-label="Cities"
          className="flex flex-wrap gap-1 border-t border-[hsl(var(--foreground)/0.1)] pt-4"
        >
          {stops.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                aria-pressed={place.id === selected}
                onClick={() => choose(place.id)}
                className="press text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background min-h-8 rounded-full px-2.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[hsl(var(--ring))]"
              >
                {place.city}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
