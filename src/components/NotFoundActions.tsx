"use client";

import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import Link from "next/link";

/** Home, or open the site search (the same palette Ctrl K opens). */
export default function NotFoundActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
        Go home
      </Link>
      <button
        type="button"
        onClick={() =>
          window.dispatchEvent(
            new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
          )
        }
        className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
      >
        <Search aria-hidden />
        Search the site
      </button>
    </div>
  );
}
