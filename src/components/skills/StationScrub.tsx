"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

const FRAMES = 60;
const src = (i: number) => `/img/3d/station/${i}.webp`;

const STEPS = [
  {
    title: "A PhenoCam on a mast",
    body: "Photographs the same canopy through the day, every day of the season.",
  },
  {
    title: "A weather station beside it",
    body: "Logs PAR, wind, soil moisture, humidity, temperature and rain, so the pictures have their weather.",
  },
  {
    title: "A drone over the rows",
    body: "Maps the whole field from above when a survey needs more than one view.",
  },
];

/**
 * The field kit as a clay model that turns with the scroll: 60 pre-rendered
 * frames drawn to a canvas inside a sticky box. A coarse pass of frames loads
 * first, the rest when the browser is idle, and the nearest loaded frame is
 * always shown. Under reduced motion it is one still frame with all three
 * captions.
 */
export default function StationScrub() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalm(true);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frames: (HTMLImageElement | undefined)[] = new Array(FRAMES);
    let shown = -1;
    let raf = 0;
    let started = false;

    const draw = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      setStep(Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length)));
      let i = Math.round(progress * (FRAMES - 1));
      while (i > 0 && !(frames[i]?.complete && frames[i]!.naturalWidth)) i -= 1;
      const image = frames[i];
      if (i === shown || !image?.complete || !image.naturalWidth) return;
      shown = i;
      if (canvas.width !== image.naturalWidth) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0);
      setDrawn(true);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const load = (i: number) => {
      if (frames[i]) return;
      const image = new Image();
      image.decoding = "async";
      image.src = src(i);
      image.onload = schedule;
      frames[i] = image;
    };

    const start = () => {
      if (started) return;
      started = true;
      load(0);
      load(FRAMES - 1);
      for (let i = 6; i < FRAMES; i += 6) load(i);
      const idle =
        window.requestIdleCallback ??
        ((fn: () => void) => window.setTimeout(fn, 300));
      idle(() => {
        for (let i = 0; i < FRAMES; i += 1) load(i);
      });
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    };

    // Frames start loading only when the section is close.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near.disconnect();
          start();
        }
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(section);

    return () => {
      near.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="kit-heading"
      className={cn("relative", calm ? "" : "h-[240vh]")}
    >
      <div
        className={cn(
          "grid items-center gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]",
          !calm &&
            "sticky top-[calc(var(--header-h)+16px)] min-h-[calc(100svh-var(--header-h)-32px)]",
        )}
      >
        <div className="flex flex-col gap-6">
          <h2 id="kit-heading" className="section-title">
            the field kit
          </h2>
          <ol className="flex flex-col gap-2" aria-live="polite">
            {STEPS.map((item, index) => {
              const on = calm || index === step;
              return (
                <li
                  key={item.title}
                  className={cn(
                    "rounded-[16px] px-4 py-3 transition-[background-color,opacity] duration-300",
                    on ? "bg-foreground/[0.05] opacity-100" : "opacity-45",
                  )}
                >
                  <p className="font-medium">{item.title}</p>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {item.body}
                  </p>
                </li>
              );
            })}
          </ol>
          {!calm && <p className="mono-label">Scroll to turn the model</p>}
        </div>
        <div className="relative aspect-[3/2] w-full overflow-hidden">
          {/* The first frame stands in until the canvas draws. */}
          <img
            src={src(calm ? 30 : 0)}
            alt="A clay model of a field station: a PhenoCam on a mast, a weather station and a drone over rows of crop"
            width={960}
            height={640}
            loading="lazy"
            className={cn(
              "absolute inset-0 size-full scale-[1.32] object-contain transition-opacity duration-300",
              drawn && !calm ? "opacity-0" : "opacity-100",
            )}
          />
          <canvas
            ref={canvasRef}
            aria-hidden
            className={cn(
              "absolute inset-0 size-full scale-[1.32] object-contain",
              calm && "hidden",
            )}
          />
        </div>
      </div>
    </section>
  );
}
