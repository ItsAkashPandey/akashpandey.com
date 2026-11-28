"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** The reference as selectable text, plus a button that copies it. */
export default function CopyCitation({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <div className="record-surface flex flex-col gap-4 rounded-[20px] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
      <p className="font-mono text-sm leading-relaxed break-words select-all">
        {text}
      </p>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard
            .writeText(text)
            .then(() => setState("copied"))
            .catch(() => setState("failed"))
        }
        className="press bg-card hover:bg-accent inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-[10px] px-4 text-sm font-medium shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.16),0_1px_2px_rgb(10_14_22/0.06)]"
      >
        {state === "copied" ? (
          <Check className="size-4 text-[hsl(var(--accent-ink))]" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
        <span aria-live="polite">
          {state === "copied"
            ? "Copied"
            : state === "failed"
              ? "Select and copy"
              : "Copy citation"}
        </span>
      </button>
    </div>
  );
}
