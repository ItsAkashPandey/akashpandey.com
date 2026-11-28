import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "ios-prevent-zoom bg-card placeholder:text-muted-foreground/80 flex h-11 w-full rounded-[10px] border-0 px-3.5 py-1 file:border-0 file:bg-transparent file:text-sm file:font-medium shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.2),0_1px_2px_rgb(10_14_22/0.04)] transition-shadow duration-150 hover:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.32),0_1px_2px_rgb(10_14_22/0.04)] focus-visible:shadow-[0_0_0_1.5px_hsl(var(--ring)),0_0_0_4px_hsl(var(--ring)/0.14)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:shadow-[0_0_0_1.5px_hsl(var(--destructive))]",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
