import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** "All publications" style link: text plus a forward arrow, it navigates on. */
export default function SectionLink({
  href,
  children,
  inline = false,
}: {
  href: string;
  children: ReactNode;
  inline?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-[6px] font-medium text-[hsl(var(--accent-ink))]",
        inline ? "text-base" : "text-[15px]",
      )}
    >
      <span className="underline decoration-current/25 underline-offset-4 transition-[text-decoration-color] group-hover:decoration-current">
        {children}
      </span>
      <ArrowRight
        className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
