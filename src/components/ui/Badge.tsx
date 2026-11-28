import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[6px] px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default:
          "bg-foreground/[0.05] text-foreground shadow-[inset_0_0_0_0.5px_hsl(var(--foreground)/0.12)] hover:bg-foreground/[0.09]",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[inset_0_0_0_0.5px_hsl(var(--foreground)/0.08)]",
        destructive: "bg-destructive/10 text-destructive",
        outline:
          "text-muted-foreground shadow-[inset_0_0_0_0.5px_hsl(var(--foreground)/0.18)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
