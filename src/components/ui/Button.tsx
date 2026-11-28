import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Sizes follow the house values: 32 / 40 / 48px tall, radius 8 / 10 / 12.
// Every button presses to 0.97, shows a 2px accent ring on keyboard focus,
// and dims with a not-allowed cursor when disabled.
const buttonVariants = cva(
  "press inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 aria-busy:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(10_14_22/0.14)] hover:bg-[color-mix(in_oklab,hsl(var(--primary)),black_10%)] dark:hover:bg-[color-mix(in_oklab,hsl(var(--primary)),white_10%)]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "bg-card text-foreground shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.16),0_1px_2px_rgb(10_14_22/0.06)] hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        ghost:
          "text-foreground/85 hover:bg-foreground/[0.06] hover:text-foreground",
        glass: "glass text-foreground hover:bg-[var(--glass-tint-strong)]",
        link: "text-[hsl(var(--accent-ink))] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 rounded-[10px] px-4 text-[15px]",
        sm: "h-8 rounded-[8px] px-3 text-[13px]",
        lg: "h-12 rounded-[12px] px-[22px] text-base",
        icon: "hit size-10 rounded-[10px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
