"use client";

import { useEffect } from "react";

/*
 * The lens map for liquid glass: red runs left to right, green top to
 * bottom, and a blurred neutral plate in the middle leaves the centre still,
 * so only the bezel bends what sits behind it.
 */
const LENS_MAP = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='100' viewBox='0 0 200 100' preserveAspectRatio='none'>" +
    "<defs>" +
    "<linearGradient id='r' x1='0' x2='1'><stop offset='0' stop-color='#000'/><stop offset='1' stop-color='#f00'/></linearGradient>" +
    "<linearGradient id='g' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='#000'/><stop offset='1' stop-color='#0f0'/></linearGradient>" +
    "<filter id='b' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='7'/></filter>" +
    "</defs>" +
    "<rect width='200' height='100' fill='url(#r)'/>" +
    "<rect width='200' height='100' fill='url(#g)' style='mix-blend-mode:screen'/>" +
    "<rect x='16' y='14' width='168' height='72' rx='30' fill='rgb(128,128,0)' filter='url(#b)'/>" +
    "</svg>",
)}`;

/**
 * Shared SVG filters: the liquid-glass lens (Chromium only, switched on with
 * a class on <html>) and the torn edge the paper-collage strips use.
 */
export default function SvgFilters() {
  useEffect(() => {
    const brands =
      (
        navigator as Navigator & {
          userAgentData?: { brands: { brand: string }[] };
        }
      ).userAgentData?.brands ?? [];
    const chromium = brands.some((entry) => entry.brand === "Chromium");
    const calm = matchMedia("(prefers-reduced-transparency: reduce)").matches;
    if (chromium && !calm) document.documentElement.classList.add("liquid-on");
  }, []);

  return (
    <svg
      aria-hidden
      width="0"
      height="0"
      className="pointer-events-none absolute size-0 overflow-hidden"
    >
      <defs>
        <filter
          id="liquid-glass"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={LENS_MAP}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="lens"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lens"
            scale="34"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="torn-edge" x="-4%" y="-30%" width="108%" height="160%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035 0.42"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="torn-sticker" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06"
            numOctaves="2"
            seed="3"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
