"use client";

import { cn } from "@/lib/utils";
import { useRef, type ReactNode } from "react";
import { useSpringTilt } from "./useSpringTilt";

/** Wraps an object so it leans toward the pointer on a slow spring. */
export default function TiltFrame({
  children,
  className,
  max = 6,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useSpringTilt(ref, { max });
  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
