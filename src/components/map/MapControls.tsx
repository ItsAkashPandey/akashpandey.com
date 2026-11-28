import ThinkingOrb from "@/components/fx/ThinkingOrb";
import {
  House,
  Map as MapIcon,
  Minus,
  Plus,
  Satellite,
  Waypoints,
} from "lucide-react";
import type { ReactNode } from "react";

type MapControlsProps = {
  disabled: boolean;
  imagery: boolean;
  locateDisabled: boolean;
  locating: boolean;
  onLocate: () => void;
  onToggleImagery: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

const buttonClass =
  "press text-foreground hover:bg-foreground/[0.07] flex size-10 items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

function ControlButton({
  label,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={buttonClass}
    >
      {children}
    </button>
  );
}

const groupClass =
  "glass-strong flex flex-col divide-y divide-[hsl(var(--foreground)/0.1)] overflow-hidden rounded-[12px]";

export default function MapControls({
  disabled,
  imagery,
  locateDisabled,
  locating,
  onLocate,
  onToggleImagery,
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

      <div role="group" aria-label="Map layers" className={groupClass}>
        <ControlButton
          label="Show the distance between you and Akash"
          disabled={disabled || locateDisabled || locating}
          onClick={onLocate}
        >
          {locating ? (
            <ThinkingOrb variant="ripple" size={20} className="text-ink" />
          ) : (
            <Waypoints className="text-ink size-4" />
          )}
        </ControlButton>
        <ControlButton
          label={imagery ? "Switch to the map" : "Switch to satellite imagery"}
          pressed={imagery}
          disabled={disabled}
          onClick={onToggleImagery}
        >
          {imagery ? (
            <MapIcon className="size-4" />
          ) : (
            <Satellite className="size-4" />
          )}
        </ControlButton>
      </div>
    </div>
  );
}
