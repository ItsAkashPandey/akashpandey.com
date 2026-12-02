import ThinkingOrb from "@/components/fx/ThinkingOrb";
import { House, Minus, Plus, Waypoints } from "lucide-react";
import type { ReactNode } from "react";

type MapControlsProps = {
  disabled: boolean;
  locateDisabled: boolean;
  locating: boolean;
  onLocate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

const buttonClass =
  "press text-foreground hover:bg-foreground/[0.06] flex size-10 items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

function ControlButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={buttonClass}
    >
      {children}
    </button>
  );
}

const groupClass =
  "flex flex-col divide-y divide-foreground/10 overflow-hidden rounded-[14px] bg-card shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),var(--e-2)]";

export default function MapControls({
  disabled,
  locateDisabled,
  locating,
  onLocate,
  onZoomIn,
  onZoomOut,
  onReset,
}: MapControlsProps) {
  return (
    <div className="absolute top-3 left-3 z-30 flex flex-col gap-2">
      <div role="group" aria-label="Map view" className={groupClass}>
        <ControlButton label="Zoom in" disabled={disabled} onClick={onZoomIn}>
          <Plus className="size-4" />
        </ControlButton>
        <ControlButton label="Zoom out" disabled={disabled} onClick={onZoomOut}>
          <Minus className="size-4" />
        </ControlButton>
        <ControlButton
          label="Back to the starting view"
          disabled={disabled}
          onClick={onReset}
        >
          <House className="size-4" />
        </ControlButton>
      </div>

      <div role="group" aria-label="Distance" className={groupClass}>
        <ControlButton
          label="Show the distance between you and Akash"
          disabled={disabled || locateDisabled || locating}
          onClick={onLocate}
        >
          {locating ? (
            <ThinkingOrb
              variant="ripple"
              size={20}
              className="text-[hsl(var(--accent-ink))]"
            />
          ) : (
            <Waypoints className="size-4 text-[hsl(var(--accent-ink))]" />
          )}
        </ControlButton>
      </div>
    </div>
  );
}
