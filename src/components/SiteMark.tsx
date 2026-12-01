import { cn } from "@/lib/utils";

/**
 * The site's mark: a planet whose face is the pine-on-a-ridge "A", with a
 * comet on its orbit. The same drawing as public/favicon.svg. The gradient
 * ids are fixed: every copy on a page defines them identically, so whichever
 * one the browser picks renders the same.
 */
export default function SiteMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={cn("size-8 shrink-0 overflow-visible", className)}
    >
      <defs>
        <linearGradient
          id="ap-mark-tail"
          x1="4"
          y1="44"
          x2="58"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#f4c27a" stopOpacity="0" />
          <stop offset="0.55" stopColor="#f4c27a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f4c27a" />
        </linearGradient>
        <radialGradient id="ap-mark-planet" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#2a9a68" />
          <stop offset="1" stopColor="#145c3c" />
        </radialGradient>
      </defs>
      <path
        d="M6.5 41.5C2 31 30 13.5 51.5 15.6"
        fill="none"
        stroke="#f4c27a"
        strokeOpacity="0.35"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="21" fill="url(#ap-mark-planet)" />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="M32 17.5 44.5 44h-25Z M24.9 32.5h14.2l.75 1.6H24.15Z M32 37l3.9 7h-7.8Z"
      />
      <path
        d="M5 44.5C14 58 48 46 57 22"
        fill="none"
        stroke="url(#ap-mark-tail)"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle className="site-mark__comet" cx="57" cy="22" r="5" fill="#f4c27a" />
    </svg>
  );
}
