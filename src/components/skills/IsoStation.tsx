"use client";

import ThinkingOrb from "@/components/fx/ThinkingOrb";
import { useSpringTilt } from "@/components/fx/useSpringTilt";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState } from "react";

/*
 * An isometric hairline drawing of the workflow: field instruments feed a
 * laptop, which turns their records into map layers. It runs on real values:
 * the sun's position over Roorkee right now sets the length and direction of
 * the mast shadows and whether the camera is taking frames (a PhenoCam only
 * needs daylight), the weather station logs day and night, and the drone
 * only sends data while the visitor flies a survey. Beside it, a panel lists
 * every part with its tools; pointing at a part or at its row lights both,
 * and choosing either jumps to those tools.
 */

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const U = 26; // one grid unit in px
const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * COS * U,
  (x + y) * SIN * U - z * U,
];
const pt = (x: number, y: number, z = 0) =>
  iso(x, y, z)
    .map((v) => v.toFixed(1))
    .join(",");
const poly = (points: [number, number, number][]) =>
  points.map(([x, y, z]) => pt(x, y, z)).join(" ");

/** Faces of a box from (x, y, z) with size (w, d, h). */
function boxFaces(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
) {
  return {
    top: poly([
      [x, y, z + h],
      [x + w, y, z + h],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ]),
    left: poly([
      [x, y + d, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ]),
    right: poly([
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x + w, y, z + h],
    ]),
  };
}

function Box(props: {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
}) {
  const f = boxFaces(props.x, props.y, props.z, props.w, props.d, props.h);
  return (
    <>
      <polygon points={f.left} className="face-left" />
      <polygon points={f.right} className="face-right" />
      <polygon points={f.top} className="face-top" />
    </>
  );
}

/** Low-precision solar position (degrees), good to a fraction of a degree. */
function sunPosition(date: Date, lat: number, lon: number) {
  const rad = Math.PI / 180;
  const d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const g = ((357.529 + 0.98560028 * d) % 360) * rad;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = (gmst * 15 + lon) * rad - ra;
  const phi = lat * rad;
  const alt = Math.asin(
    Math.sin(phi) * Math.sin(dec) +
      Math.cos(phi) * Math.cos(dec) * Math.cos(ha),
  );
  const az = Math.atan2(
    -Math.sin(ha),
    Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(ha),
  );
  return { altitude: alt / rad, azimuth: (az / rad + 360) % 360 };
}

const ROORKEE = { lat: 29.866, lon: 77.896 };

type PartId = "phenocam" | "weather" | "drone" | "satellite" | "laptop" | "map";

const PARTS: Record<PartId, { label: string; target: string }> = {
  phenocam: { label: "PhenoCam", target: "group-ground-sensors" },
  weather: { label: "Weather station", target: "group-ground-sensors" },
  drone: { label: "Survey drone", target: "group-uavs" },
  satellite: {
    label: "Satellite imagery",
    target: "group-geospatial-analysis",
  },
  laptop: { label: "Processing", target: "group-programming" },
  map: {
    label: "Map layers and time series",
    target: "group-geospatial-analysis",
  },
};

/** The order the panel lists them in: from the field to the map. */
const PART_ORDER: PartId[] = [
  "phenocam",
  "weather",
  "drone",
  "satellite",
  "laptop",
  "map",
];

/** The tools on the skills page that each part stands for. */
const tools: Record<PartId, string[]> = {
  phenocam: ["PhenoCam", "Spectroradiometer"],
  weather: ["Weather Station"],
  drone: ["IdeaForge Q6", "Trinity F90+", "DJI Matrice 100", "Pix4D Mapper"],
  satellite: ["Google Earth Engine", "ERDAS IMAGINE", "ENVI"],
  laptop: ["Python", "R"],
  map: ["QGIS", "ArcGIS Pro"],
};

// Flow paths, in grid units: where each instrument's records travel.
const FLOWS: { id: PartId; d: string }[] = [
  {
    id: "phenocam",
    d: `M${pt(1.4, 1.4, 0.2)} L${pt(1.4, 7.6, 0.02)} L${pt(9.6, 7.6, 0.02)}`,
  },
  {
    id: "weather",
    d: `M${pt(5.4, 1.4, 0.2)} L${pt(9.6, 1.4, 0.02)} L${pt(9.6, 6.8, 0.02)}`,
  },
  {
    id: "drone",
    d: `M${pt(2.2, 5.4, 4)} C${pt(5, 6.4, 4)} ${pt(9, 6.6, 3)} ${pt(10, 7, 1.1)}`,
  },
  {
    id: "satellite",
    d: `M${pt(8.6, -3, 8.6)} C${pt(10, -1, 6)} ${pt(10.6, 4, 3)} ${pt(10.4, 6.4, 1.1)}`,
  },
  {
    id: "map",
    d: `M${pt(11.2, 8.2, 0.4)} L${pt(13.2, 8.2, 0.02)} L${pt(13.2, 10, 0.02)}`,
  },
];

export default function IsoStation() {
  const [now, setNow] = useState<Date | null>(null);
  const [active, setActive] = useState<PartId | null>(null);
  const [flying, setFlying] = useState(false);
  const flowRefs = useRef<Partial<Record<PartId, SVGPathElement | null>>>({});
  const droneRef = useRef<SVGGElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useSpringTilt(stageRef, { max: 6, asVariables: true });
  const rates = useRef<Record<PartId, number>>({
    phenocam: 0,
    weather: 0.5,
    drone: 0,
    satellite: 0.3,
    laptop: 0,
    map: 0.45,
  });

  // The clock: once a minute is enough for the sun.
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const sun = useMemo(
    () =>
      now
        ? sunPosition(now, ROORKEE.lat, ROORKEE.lon)
        : { altitude: 40, azimuth: 160 },
    [now],
  );
  const day = sun.altitude > 0;
  const liveRates = useMemo<Record<PartId, number>>(
    () => ({
      phenocam: day
        ? 0.35 + 0.55 * Math.sin((sun.altitude * Math.PI) / 180)
        : 0,
      weather: 0.5,
      drone: flying ? 1 : 0,
      satellite: 0.3,
      laptop: 0,
      map: 0.45,
    }),
    [day, sun.altitude, flying],
  );
  useEffect(() => {
    rates.current = liveRates;
  }, [liveRates]);

  // Dashes move at each flow's live rate; a rate of zero stops the flow.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const offsets: Record<string, number> = {};
    let last: number | undefined;
    let raf = 0;
    let visible = true;
    const tick = (t: number) => {
      const dt = last === undefined ? 0 : Math.min(0.05, (t - last) / 1000);
      last = t;
      for (const flow of FLOWS) {
        const path = flowRefs.current[flow.id];
        if (!path) continue;
        offsets[flow.id] =
          (offsets[flow.id] ?? 0) - rates.current[flow.id] * dt * 0.18;
        path.style.strokeDashoffset = offsets[flow.id].toFixed(4);
      }
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const root = flowRefs.current.map?.ownerSVGElement;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible && !raf) {
        last = undefined;
        raf = requestAnimationFrame(tick);
      }
    });
    if (root) io.observe(root);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  // A survey: the drone runs lawnmower lines over the field, then lands.
  useEffect(() => {
    const drone = droneRef.current;
    if (!flying || !drone) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = window.setTimeout(() => setFlying(false), 2500);
      return () => window.clearTimeout(timer);
    }
    const lines = [1.2, 2.6, 4.0, 5.4];
    const legs: [number, number][] = [];
    lines.forEach((y, i) => {
      legs.push(i % 2 ? [6, y] : [1, y]);
      legs.push(i % 2 ? [1, y] : [6, y]);
    });
    const start = performance.now();
    const duration = 7000;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const f = p * (legs.length - 1);
      const i = Math.min(legs.length - 2, Math.floor(f));
      const k = f - i;
      const x = legs[i][0] + (legs[i + 1][0] - legs[i][0]) * k;
      const y = legs[i][1] + (legs[i + 1][1] - legs[i][1]) * k;
      const [sx, sy] = iso(x, y, 4.6);
      const [hx, hy] = iso(3.2, 4, 4.6);
      drone.setAttribute(
        "transform",
        `translate(${(sx - hx).toFixed(1)} ${(sy - hy).toFixed(1)})`,
      );
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        drone.setAttribute("transform", "");
        setFlying(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flying]);

  // Shadows fall away from the sun: azimuth from north, clockwise; the grid
  // has x running east and y running south.
  const shadow = (x: number, y: number, height: number) => {
    if (!day) return null;
    const length = Math.min(
      3.2,
      height / Math.tan((Math.max(sun.altitude, 6) * Math.PI) / 180),
    );
    const az = (sun.azimuth * Math.PI) / 180;
    const sx = x - Math.sin(az) * length;
    const sy = y + Math.cos(az) * length;
    return (
      <line
        x1={iso(x, y)[0]}
        y1={iso(x, y)[1]}
        x2={iso(sx, sy)[0]}
        y2={iso(sx, sy)[1]}
        className="iso-shadow"
      />
    );
  };

  const time = now
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      }).format(now)
    : "--:--";

  const part = (id: PartId, children: React.ReactNode) => (
    <g
      tabIndex={0}
      role="button"
      aria-label={`${PARTS[id].label}. Go to these tools.`}
      data-active={active === id}
      onPointerEnter={() => setActive(id)}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive(id)}
      onBlur={() => setActive(null)}
      onClick={() => {
        window.location.hash = PARTS[id].target;
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.location.hash = PARTS[id].target;
        }
      }}
      className="iso-part"
    >
      {children}
    </g>
  );

  const activeTools = active ? tools[active] : null;

  return (
    <figure
      ref={stageRef}
      className="iso-wrap surface iso-stage relative grid overflow-hidden rounded-[28px] lg:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="relative flex min-w-0 flex-col">
        <svg
          viewBox="-205 -200 525 570"
          className="iso iso-tilt mx-auto block h-auto w-full max-w-[600px] py-6 lg:h-[min(620px,66svh)] lg:w-auto lg:max-w-full"
          role="group"
          aria-label="Isometric drawing of the workflow from field instruments to map layers"
        >
          {/* field plate with crop rows */}
          <Box x={0} y={0} z={-0.35} w={7} d={7} h={0.35} />
          {[...Array(9)].map((_, i) => {
            const y = 0.6 + i * 0.72;
            return (
              <line
                key={y}
                x1={iso(0.4, y)[0]}
                y1={iso(0.4, y)[1]}
                x2={iso(6.6, y)[0]}
                y2={iso(6.6, y)[1]}
                className="iso-row"
              />
            );
          })}
          {shadow(1.4, 1.4, 4.2)}
          {shadow(5.4, 1.4, 3)}

          {FLOWS.map((flow) => (
            <path
              key={flow.id}
              ref={(node) => {
                flowRefs.current[flow.id] = node;
              }}
              d={flow.d}
              pathLength={1}
              className={cn("iso-flow", liveRates[flow.id] === 0 && "is-still")}
            />
          ))}

          {part(
            "phenocam",
            <>
              <line
                x1={iso(1.4, 1.4)[0]}
                y1={iso(1.4, 1.4)[1]}
                x2={iso(1.4, 1.4, 4.2)[0]}
                y2={iso(1.4, 1.4, 4.2)[1]}
              />
              <Box x={1.1} y={1.1} z={4.2} w={0.9} d={0.6} h={0.55} />
              <path
                d={`M${pt(2, 1.4, 4.4)} L${pt(4.6, 3.8, 0)} M${pt(2, 1.6, 4.3)} L${pt(3.2, 5.6, 0)}`}
                className={cn("iso-view", day && "is-on")}
              />
            </>,
          )}

          {part(
            "weather",
            <>
              <line
                x1={iso(5.4, 1.4)[0]}
                y1={iso(5.4, 1.4)[1]}
                x2={iso(5.4, 1.4, 3)[0]}
                y2={iso(5.4, 1.4, 3)[1]}
              />
              <line
                x1={iso(4.8, 1.4, 3)[0]}
                y1={iso(4.8, 1.4, 3)[1]}
                x2={iso(6, 1.4, 3)[0]}
                y2={iso(6, 1.4, 3)[1]}
              />
              {[0, 1, 2].map((i) => (
                <circle
                  key={i}
                  cx={iso(6, 1.4 + (i - 1) * 0.3, 3.15)[0]}
                  cy={iso(6, 1.4 + (i - 1) * 0.3, 3.15)[1]}
                  r="3.2"
                  className="face-top"
                />
              ))}
              <Box x={5.15} y={1.6} z={1.2} w={0.5} d={0.4} h={0.7} />
            </>,
          )}

          {part(
            "drone",
            <g
              transform={`translate(${(iso(2.2, 5.4, 4)[0] - iso(3.2, 4, 4.6)[0]).toFixed(1)} ${(iso(2.2, 5.4, 4)[1] - iso(3.2, 4, 4.6)[1]).toFixed(1)})`}
            >
              <g ref={droneRef}>
                <line
                  x1={iso(2.6, 3.4, 4.6)[0]}
                  y1={iso(2.6, 3.4, 4.6)[1]}
                  x2={iso(3.8, 4.6, 4.6)[0]}
                  y2={iso(3.8, 4.6, 4.6)[1]}
                />
                <line
                  x1={iso(3.8, 3.4, 4.6)[0]}
                  y1={iso(3.8, 3.4, 4.6)[1]}
                  x2={iso(2.6, 4.6, 4.6)[0]}
                  y2={iso(2.6, 4.6, 4.6)[1]}
                />
                {[
                  [2.6, 3.4],
                  [3.8, 3.4],
                  [3.8, 4.6],
                  [2.6, 4.6],
                ].map(([x, y]) => (
                  <ellipse
                    key={`${x}-${y}`}
                    cx={iso(x, y, 4.6)[0]}
                    cy={iso(x, y, 4.6)[1]}
                    rx="9"
                    ry="5"
                    className="iso-rotor"
                  />
                ))}
                <Box x={3} y={3.8} z={4.45} w={0.4} d={0.4} h={0.25} />
              </g>
            </g>,
          )}

          {part(
            "satellite",
            <>
              <Box x={8.3} y={-3.3} z={8.3} w={0.6} d={0.6} h={0.6} />
              {[-1, 1].map((side) => (
                <polygon
                  key={side}
                  points={poly([
                    [8.6 + side * 0.5, -3.3, 8.75],
                    [8.6 + side * 1.9, -3.3, 8.75],
                    [8.6 + side * 1.9, -2.7, 8.75],
                    [8.6 + side * 0.5, -2.7, 8.75],
                  ])}
                  className="face-panel"
                />
              ))}
            </>,
          )}

          {part(
            "laptop",
            <>
              <Box x={9.4} y={6.2} z={0} w={1.6} d={1.2} h={0.12} />
              <polygon
                points={poly([
                  [9.4, 6.2, 0.12],
                  [11, 6.2, 0.12],
                  [11, 6.2, 1.2],
                  [9.4, 6.2, 1.2],
                ])}
                className="face-screen"
              />
            </>,
          )}

          {part(
            "map",
            <>
              {[0, 0.35, 0.7].map((z, i) => (
                <polygon
                  key={z}
                  points={poly([
                    [12, 9, z],
                    [14.4, 9, z],
                    [14.4, 11.4, z],
                    [12, 11.4, z],
                  ])}
                  className={i === 2 ? "face-map" : "face-top"}
                />
              ))}
            </>,
          )}

          {/* the sun's bearing, a small mark at the plate's edge */}
          {day &&
            (() => {
              const az = (sun.azimuth * Math.PI) / 180;
              const [cx, cy] = iso(
                3.5 + Math.sin(az) * 6.4,
                3.5 - Math.cos(az) * 6.4,
                2.4 + sun.altitude / 14,
              );
              return <circle cx={cx} cy={cy} r="9" className="iso-sun" />;
            })()}
        </svg>

        <div className="glass relative order-first m-3 mb-0 flex w-fit flex-col gap-0.5 rounded-[14px] px-3.5 py-2.5 sm:absolute sm:top-4 sm:left-4 sm:m-0">
          <span className="font-mono text-xs tabular-nums">
            Roorkee {time} IST
          </span>
          <span className="text-muted-foreground text-xs">
            {now
              ? day
                ? `Sun ${Math.round(sun.altitude)}° up, the camera is taking frames`
                : "Night: the camera rests, the weather station keeps logging"
              : "Reading the clock"}
          </span>
        </div>
      </div>

      {/* Every part, with the tools behind it. Pointing at a row lights the
          part in the drawing, and pointing at the part lights its row. */}
      <div className="flex flex-col gap-4 border-t-[0.5px] border-[hsl(var(--foreground)/0.12)] bg-[hsl(var(--card)/0.72)] p-4 sm:p-5 lg:border-t-0 lg:border-l-[0.5px]">
        <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
          {PART_ORDER.map((id) => (
            <li key={id}>
              <a
                href={`#${PARTS[id].target}`}
                data-active={active === id}
                onPointerEnter={() => setActive(id)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(id)}
                onBlur={() => setActive(null)}
                className="flex flex-col gap-0.5 rounded-[12px] px-3 py-2.5 transition-colors duration-150 hover:bg-[hsl(var(--foreground)/0.05)] data-[active=true]:bg-[hsl(var(--accent-ink)/0.1)]"
              >
                <span className="text-sm font-medium">{PARTS[id].label}</span>
                <span className="text-muted-foreground text-xs leading-snug">
                  {tools[id].join(", ")}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="sr-only" aria-live="polite">
          {active && activeTools
            ? `${PARTS[active].label}: ${activeTools.join(", ")}`
            : ""}
        </p>
        <button
          type="button"
          onClick={() => setFlying(true)}
          disabled={flying}
          className="press bg-card hover:bg-accent mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-[10px] px-4 text-sm font-medium shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.16),0_1px_2px_rgb(10_14_22/0.06)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {flying && (
            <ThinkingOrb
              variant="orbit"
              size={18}
              className="text-[hsl(var(--accent-ink))]"
            />
          )}
          {flying ? "Surveying the field" : "Fly a survey"}
        </button>
      </div>
    </figure>
  );
}
