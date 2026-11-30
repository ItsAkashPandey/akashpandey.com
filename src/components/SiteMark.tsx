import { cn } from "@/lib/utils";

/**
 * The site's mark: a pine on a ridge that is also an "A", with the sun
 * beside it. The same drawing as public/favicon.svg.
 */
export default function SiteMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={cn("size-7 shrink-0", className)}
    >
      <rect width="64" height="64" rx="15" fill="#1a754c" />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="M32 9 53 53H11Z M20.07 34h23.86l1.24 2.6H18.83Z M32 41l6.5 12h-13Z"
      />
      <circle cx="49" cy="15.5" r="4.6" fill="#f4c27a" />
    </svg>
  );
}
