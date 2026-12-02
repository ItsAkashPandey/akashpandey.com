"use client";

import { useSpringTilt } from "@/components/fx/useSpringTilt";
import ImageLightbox from "@/components/ImageLightbox";
import StackedImageDeck from "@/components/StackedImageDeck";
import type { Photo } from "@/lib/photo";
import { useRef, useState } from "react";

/**
 * Akash's own photos as a deck of prints standing in space: the deck leans
 * toward the pointer on a spring and the cards behind fan out at depth.
 * Nothing is written on the photos. Swipe, drag or use the arrows to go
 * through them; a tap opens the photo full size.
 */
export default function HeroPortraits({
  photos,
  name,
}: {
  photos: Photo[];
  name: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useSpringTilt(stageRef, { max: 7, asVariables: true });

  return (
    <div className="hero-stage relative mx-auto w-full max-w-[460px] py-4 sm:py-8">
      <div ref={stageRef} className="hero-tilt relative mx-auto w-fit">
        <StackedImageDeck
          photos={photos}
          alt={name}
          imageWidth={390}
          imageHeight={520}
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 315px, 285px"
          quality={84}
          priority
          fit="cover"
          stackSize={4}
          className="h-[380px] w-[285px] rounded-[24px] sm:h-[420px] sm:w-[315px] lg:h-[470px] lg:w-[352px]"
          cardClassName="rounded-[24px]"
          onImageClick={setOpen}
        />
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
