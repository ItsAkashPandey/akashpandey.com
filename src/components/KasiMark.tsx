import { cn } from "@/lib/utils";

type KasiMarkProps = {
  active?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "size-8",
  md: "size-10",
  lg: "size-11",
};

/**
 * Kasi's mark, from the same family as the site mark: a small planet with a
 * shoot on its face and a comet on its orbit. Drawn in currentColor so it
 * sits in ink, in the accent, or in white on the primary button; only the
 * comet keeps the warm accent, and it breathes while Kasi is open (held
 * still under reduced motion).
 */
export default function KasiMark({
  active = true,
  className,
  size = "md",
}: KasiMarkProps) {
  return (
    <span
      aria-hidden
      data-active={active ? "true" : "false"}
      className={cn(
        "kasi-mark relative grid shrink-0 place-items-center transition-colors duration-300",
        sizeClasses[size],
        active
          ? "text-[hsl(var(--accent-ink))]"
          : "text-muted-foreground opacity-80",
        className,
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-full overflow-visible"
      >
        {/* The far side of the orbit, behind the planet. */}
        <path
          d="M4.2 20.6C2.4 14.6 15 7.6 25.6 8.2"
          strokeWidth="1.4"
          strokeOpacity=".35"
        />
        <circle
          cx="16"
          cy="16"
          r="9.6"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity=".12"
        />
        {/* The shoot on the planet's face. */}
        <path d="M16 22.2v-6.4" strokeWidth="1.5" />
        <path
          d="M16 16.4c-.4-2.3-1.9-3.6-4.2-3.8-.2 2.4 1.3 4.1 4.2 3.8Z"
          strokeWidth="1.3"
          fill="currentColor"
          fillOpacity=".22"
        />
        <path
          d="M16 15.1c.4-2.5 2.1-4 4.7-4.3.2 2.6-1.4 4.5-4.7 4.3Z"
          strokeWidth="1.3"
          fill="currentColor"
          fillOpacity=".22"
        />
        {/* The near side of the orbit and the comet riding it. */}
        <path
          d="M3.6 22.2C8.4 28.8 24 23.6 28.4 11.6"
          strokeWidth="1.6"
        />
        <circle
          className="kasi-mark__comet"
          cx="28.4"
          cy="11.6"
          r="2.6"
          stroke="none"
          fill="hsl(var(--accent-warm))"
        />
      </svg>
    </span>
  );
}
