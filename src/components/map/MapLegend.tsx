const ITEMS = [
  { label: "Activities", color: "hsl(var(--activity-accent))" },
  { label: "Education", color: "hsl(var(--education-accent))" },
  { label: "Work", color: "hsl(var(--experience-accent))" },
];

/** What the pin colours mean, as a glass chip on the map. */
export default function MapLegend() {
  return (
    <ul
      aria-label="Map legend"
      className="pointer-events-none absolute bottom-3 left-3 z-30 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-full bg-[rgb(16_24_38/0.62)] px-4 py-2 text-xs text-white/85 shadow-[0_0_0_0.5px_rgb(255_255_255/0.16),0_8px_24px_rgb(0_0_0/0.35)] backdrop-blur-xl"
    >
      {ITEMS.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="border-background size-2.5 rounded-full border shadow-sm"
            style={{ backgroundColor: item.color }}
          />
          {item.label}
        </li>
      ))}
      <li className="inline-flex items-center gap-1.5">
        <span
          aria-hidden
          className="border-warm size-3 rounded-full border-2 bg-transparent"
        />
        Akash
      </li>
    </ul>
  );
}
