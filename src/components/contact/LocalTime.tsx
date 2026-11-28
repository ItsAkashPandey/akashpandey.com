"use client";

import { useEffect, useState } from "react";

/** The time in Roorkee now, so a visitor knows whether it is the middle of the night. */
export default function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const time = now
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      }).format(now)
    : "--:--";
  return (
    <time
      className="font-mono text-2xl font-medium tabular-nums"
      suppressHydrationWarning
    >
      {time}
      <span className="text-muted-foreground ml-2 text-sm">IST</span>
    </time>
  );
}
