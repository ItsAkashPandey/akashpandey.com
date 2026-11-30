"use client";

import ThinkingOrb from "@/components/fx/ThinkingOrb";
import { useSpringTilt } from "@/components/fx/useSpringTilt";
import ImageLightbox from "@/components/ImageLightbox";
import StackedImageDeck from "@/components/StackedImageDeck";
import type { Photo } from "@/lib/photo";
import { useRef, useState } from "react";

/**
 * Akash's own photos as a deck of prints standing in space: the deck leans
 * toward the pointer on a spring, the cards behind fan out at depth, and two
 * glass labels float in front of it. Swipe, drag or use the arrows to go
 * through them; a tap opens the photo full size.
 */
export default function HeroPortraits({
  photos,
  name,
  role,
  now,
}: {
  photos: Photo[];
  name: string;
  role: string;
  /** What he is working on at the moment, shown beside a working orb. */
  now: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useSpringTilt(stageRef, { max: 7, asVariables: true });

  return (
    <div className="hero-stage relative mx-auto w-full max-w-[500px] py-6 sm:py-10">
      <div ref={stageRef} className="hero-tilt relative mx-auto w-fit">
        <StackedImageDeck
          photos={photos}
          alt={name}
          imageWidth={390}
          imageHeight={520}
          sizes="(min-width: 1024px) 390px, (min-width: 640px) 340px, 300px"
          quality={84}
          priority
          fit="cover"
          stackSize={4}
          className="h-[400px] w-[300px] rounded-[26px] sm:h-[450px] sm:w-[340px] lg:h-[520px] lg:w-[390px]"
          cardClassName="rounded-[26px]"
          onImageClick={setOpen}
        />
        <div className="hero-chip hero-chip--name glass pointer-events-none absolute -bottom-5 -left-4 z-[300] flex items-center gap-3 rounded-[16px] px-4 py-3 sm:-left-12">
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold">{name}</span>
            <span className="text-muted-foreground text-xs">{role}</span>
          </span>
        </div>
        <div className="hero-chip hero-chip--now glass pointer-events-none absolute top-8 -right-5 z-[300] flex max-w-[210px] items-center gap-2.5 rounded-[14px] py-2 pr-3.5 pl-2.5 sm:-right-14">
          <ThinkingOrb variant="orbit" size={20} className="text-[hsl(var(--accent-ink))]" />
          <span className="text-xs leading-snug font-medium">{now}</span>
        </div>
      </div>
      {open !== null && (
        <ImageLightbox
          photos={photos}
          alt={name}
          currentIndex={open}
          onClose={() => setOpen(null)}
          onNavigate={setOpen}
        />
      )}
    </div>
  );
}
