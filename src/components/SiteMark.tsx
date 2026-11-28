import { cn } from "@/lib/utils";

/** A small mark: three offset planes, the site's layered bands in one glyph. */
export default function SiteMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden
      className={cn("size-7 shrink-0", className)}
      fill="none"
    >
      <rect
        x="3"
        y="10.5"
        width="15"
        height="14"
        rx="3.5"
        className="fill-foreground/10"
      />
      <rect
        x="6.5"
        y="7"
        width="15"
        height="14"
        rx="3.5"
        className="fill-foreground/25"
      />
      <rect
        x="10"
        y="3.5"
        width="15"
        height="14"
        rx="3.5"
        className="fill-[hsl(var(--accent-ink))]"
      />
    </svg>
  );
}
