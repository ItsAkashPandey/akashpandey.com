import { X } from "lucide-react";
import KasiMark from "./KasiMark";

type ChatHeaderProps = {
  compact?: boolean;
};

export default function ChatHeader({ compact = false }: ChatHeaderProps) {
  return (
    <span className="flex w-full min-w-0 items-center justify-start gap-3">
      <KasiMark active size={compact ? "md" : "lg"} />
      <span
        className={
          compact
            ? "min-w-0 flex-col items-start max-xl:sr-only xl:flex"
            : "flex min-w-0 flex-col items-start"
        }
      >
        <span
          className={
            compact
              ? "truncate text-sm leading-tight font-semibold"
              : "headline truncate text-xl leading-none"
          }
        >
          {compact ? "Ask Kasi" : "Kasi"}
        </span>
        <span
          aria-hidden
          className="text-muted-foreground mt-1 truncate text-xs leading-none"
        >
          {compact ? "Site guide" : "Akash's site guide"}
        </span>
      </span>
      {/* The whole title bar closes the window; this shows that it does. */}
      {!compact && (
        <span
          aria-hidden
          className="text-muted-foreground bg-foreground/[0.05] ml-auto grid size-8 shrink-0 place-items-center rounded-full"
        >
          <X className="size-4" />
        </span>
      )}
    </span>
  );
}
