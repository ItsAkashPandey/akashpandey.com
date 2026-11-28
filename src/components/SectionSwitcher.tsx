import { cn } from "@/lib/utils";
import type { ComponentType, SVGProps } from "react";

/**
 * A segmented control: one soft track, the active segment raised on it as a
 * small white sheet. Icons stay in ink; the count rides in mono.
 */
export const sectionSwitcherListClass =
  "grid h-auto w-full grid-cols-2 gap-1 rounded-[14px] bg-foreground/[0.05] p-1 shadow-[inset_0_0_0_0.5px_hsl(var(--foreground)/0.08)] sm:w-fit sm:min-w-[360px]";

export const sectionSwitcherTriggerClass =
  "press group relative flex h-11 min-w-0 items-center justify-start gap-2.5 rounded-[10px] px-3 text-left text-sm transition-[color,background-color,box-shadow] duration-150 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),0_1px_3px_rgb(10_14_22/0.1)] data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground";

/**
 * Ink only. A pastel rounded square behind a line icon is the most generic
 * thing an interface can do, and it was on every switcher, filter and card on
 * the site. The colour coding survives — it just lives in the stroke now.
 */
const toneClasses = {
  sky: "text-foreground",
  green: "text-foreground",
  rose: "text-foreground",
  teal: "text-foreground",
};

export function SectionSwitcherVisual({
  Icon,
  title,
  description,
  count,
  tone,
}: {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  description?: string;
  count?: number;
  tone: keyof typeof toneClasses;
}) {
  return (
    <>
      <span
        className={cn(
          "grid shrink-0 place-items-center transition-opacity group-data-[state=inactive]:opacity-55",
          toneClasses[tone],
        )}
      >
        <Icon className="size-[1.15rem] sm:size-5" strokeWidth={1.45} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-left text-sm leading-tight font-medium whitespace-normal sm:truncate sm:text-[15px]">
            {title}
          </span>
          {typeof count === "number" && (
            <span className="text-muted-foreground hidden shrink-0 font-mono text-[11px] tabular-nums sm:inline-flex">
              {count}
            </span>
          )}
        </span>
        {description && (
          <span className="text-muted-foreground mt-0.5 hidden truncate text-[11px] font-normal sm:block">
            {description}
          </span>
        )}
      </span>
    </>
  );
}
