import type {
  ExpressionSpecification,
  Map as MapLibreMap,
  StyleSpecification,
} from "maplibre-gl";

export type MapTheme = "light" | "dark";

/**
 * OpenFreeMap serves the OpenMapTiles schema with no key and no request cap.
 * The source stops at z14 but vector geometry overzooms losslessly, so the map
 * keeps sharpening to street level instead of hitting a "no data" wall the way
 * a raster basemap does.
 */
const VECTOR_SOURCE_URL = "https://tiles.openfreemap.org/planet";
const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

/** Optional imagery underlay, used only by the satellite view toggle. */
const IMAGERY_TILES = [
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
];
/** Esri's real tile coverage stops here over most of the plotted locations. */
const IMAGERY_MAX_SOURCE_ZOOM = 18;

/** The map stops where the imagery does, so it never shows upscaled blur. */
export const MAP_MAX_ZOOM = IMAGERY_MAX_SOURCE_ZOOM;

const BASEMAP_ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
const IMAGERY_ATTRIBUTION =
  'Powered by <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> · Esri, Maxar, Earthstar Geographics, and the GIS User Community';

// OpenFreeMap only ships Regular, Bold and Italic glyph stacks. Asking for a
// weight it does not serve leaves the labels unrendered.
const TEXT_FONT = ["Noto Sans Regular"];
const TEXT_FONT_STRONG = ["Noto Sans Bold"];

/**
 * OpenMapTiles' plain `name` is whatever OSM tagged as the *local* name —
 * Devanagari in most of India, Cyrillic in Russia, and so on, mixed with
 * Latin script everywhere else. A map read by an English-speaking visitor
 * needs one consistent script; `name:en` carries that when OSM has it, and
 * only place names that OpenStreetMap never translated fall through to the
 * local tag.
 */
const LABEL_FIELD: ExpressionSpecification = [
  "coalesce",
  ["get", "name:en"],
  ["get", "name"],
];

/**
 * Two instruments, one chassis. Light is paper on a desk — warm stock, muted
 * ink, water like a pale wash. Dark is the same plate under a lamp: the ink
 * inverts, the hierarchy does not. Plain single-line roads and sentence-case
 * labels throughout — the plainer read wears better than a stylised one.
 */
const palette = {
  dark: {
    ground: "#1c232b",
    water: "#09131d",
    green: "#212c2b",
    builtUp: "#222a33",
    roadMinor: "#262c34",
    roadMajor: "#353c46",
    roadTrunk: "#4c4634",
    boundary: "#46505c",
    label: "#98a2ae",
    labelHalo: "#0b0e12",
    placeLabel: "#ccd3dc",
    placeLabelMajor: "#eef1f5",
    // Imagery is a deliberate choice, so it is shown close to true tone
    // rather than dimmed to sit under the dark vector paint.
    imageryOpacity: 1,
    imagerySaturation: -0.12,
    imageryBrightnessMax: 0.94,
  },
  light: {
    ground: "#f3efe6",
    water: "#a9c9dc",
    green: "#e2e8d8",
    builtUp: "#ebe6db",
    roadMinor: "#fbfcfd",
    roadMajor: "#ffffff",
    roadTrunk: "#efe0b8",
    boundary: "#c4bdae",
    label: "#596371",
    labelHalo: "#f4f6f8",
    placeLabel: "#262c37",
    placeLabelMajor: "#161a22",
    imageryOpacity: 1,
    imagerySaturation: -0.06,
    imageryBrightnessMax: 1,
  },
} as const;

/** The three road layers dim under imagery so a photo reads clearly, then
 * restore to their real (not flat) paint when the vector map comes back —
 * road-trunk in particular fades in by zoom rather than a flat "on". */
const ROAD_NORMAL_OPACITY = {
  "road-minor": 0.85,
  "road-major": 1,
  "road-trunk": ["interpolate", ["linear"], ["zoom"], 7, 0, 8, 1],
} as const;
const ROAD_IMAGERY_OPACITY = 0.28;

export function createMapStyle(theme: MapTheme): StyleSpecification {
  const c = palette[theme];

  return {
    version: 8,
    name: "Paper map",
    // Drawn on a globe: zoomed out it is the earth with every place on it;
    // zoomed in MapLibre flattens it into the usual street or satellite map.
    projection: { type: "globe" },
    // A thin atmosphere around the earth that fades out as the view comes
    // down to a flat map.
    sky: {
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 4, 0.9, 6.5, 0],
      "sky-color": "#6fa3e0",
      "horizon-color": "#cfe3ff",
      "fog-color": "#cfe3ff",
      "sky-horizon-blend": 0.6,
      "horizon-fog-blend": 0.5,
      "fog-ground-blend": 0.2,
    },
    glyphs: GLYPHS,
    sources: {
      basemap: {
        type: "vector",
        url: VECTOR_SOURCE_URL,
        attribution: BASEMAP_ATTRIBUTION,
      },
      imagery: {
        type: "raster",
        tiles: IMAGERY_TILES,
        tileSize: 256,
        minzoom: 0,
        maxzoom: IMAGERY_MAX_SOURCE_ZOOM,
        attribution: IMAGERY_ATTRIBUTION,
      },
    },
    layers: [
      {
        id: "ground",
        type: "background",
        paint: { "background-color": c.ground },
      },
      {
        id: "imagery",
        type: "raster",
        source: "imagery",
        layout: { visibility: "none" },
        paint: {
          "raster-opacity": c.imageryOpacity,
          "raster-saturation": c.imagerySaturation,
          "raster-brightness-max": c.imageryBrightnessMax,
          "raster-fade-duration": 0,
          "raster-resampling": "linear",
        },
      },
      {
        id: "landcover-green",
        type: "fill",
        source: "basemap",
        "source-layer": "landcover",
        filter: ["match", ["get", "class"], ["wood", "grass"], true, false],
        paint: { "fill-color": c.green, "fill-opacity": 0.65 },
      },
      {
        id: "landuse-builtup",
        type: "fill",
        source: "basemap",
        "source-layer": "landuse",
        filter: [
          "match",
          ["get", "class"],
          ["residential", "commercial", "industrial"],
          true,
          false,
        ],
        paint: { "fill-color": c.builtUp, "fill-opacity": 0.5 },
      },
      {
        id: "water",
        type: "fill",
        source: "basemap",
        "source-layer": "water",
        paint: { "fill-color": c.water },
      },
      {
        id: "waterway",
        type: "line",
        source: "basemap",
        "source-layer": "waterway",
        minzoom: 8,
        paint: {
          "line-color": c.water,
          "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.6, 16, 3],
        },
      },
      {
        id: "road-minor",
        type: "line",
        source: "basemap",
        "source-layer": "transportation",
        minzoom: 11,
        filter: [
          "match",
          ["get", "class"],
          ["minor", "service", "track", "path"],
          true,
          false,
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": c.roadMinor,
          "line-width": ["interpolate", ["linear"], ["zoom"], 11, 0.4, 18, 6],
          "line-opacity": 0.85,
        },
      },
      {
        id: "road-major",
        type: "line",
        source: "basemap",
        "source-layer": "transportation",
        // Raised from 7: at the country-wide view this widget opens on,
        // z7 painted every secondary road in India at once — the exact
        // "busy old GPS unit" clutter a quiet distance map should not have.
        minzoom: 9,
        filter: [
          "match",
          ["get", "class"],
          ["secondary", "tertiary"],
          true,
          false,
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": c.roadMajor,
          "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.5, 18, 9],
        },
      },
      {
        id: "road-trunk",
        type: "line",
        source: "basemap",
        "source-layer": "transportation",
        // Same story one tier up: highways stay off until the view has
        // already zoomed past "here's the country" into "here's the city".
        minzoom: 7,
        filter: [
          "match",
          ["get", "class"],
          ["motorway", "trunk", "primary"],
          true,
          false,
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": c.roadTrunk,
          "line-width": ["interpolate", ["linear"], ["zoom"], 7, 0.4, 18, 12],
          "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0, 8, 1],
        },
      },
      {
        id: "boundary",
        type: "line",
        source: "basemap",
        "source-layer": "boundary",
        filter: ["<=", ["get", "admin_level"], 4],
        paint: {
          "line-color": c.boundary,
          "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.4, 10, 1.2],
          "line-dasharray": [3, 2],
          "line-opacity": 0.55,
        },
      },
      {
        id: "street-label",
        type: "symbol",
        source: "basemap",
        "source-layer": "transportation_name",
        minzoom: 14,
        layout: {
          "text-field": LABEL_FIELD,
          "text-font": TEXT_FONT,
          "text-size": 10,
          "symbol-placement": "line",
          "text-letter-spacing": 0.04,
        },
        paint: {
          "text-color": c.label,
          "text-halo-color": c.labelHalo,
          "text-halo-width": 1.1,
        },
      },
      {
        // Continent/country/state: the labels that carry the "here's
        // roughly where this is on Earth" read at a zoomed-out view. Bolder
        // and always on, so the map keeps its bearings before a single
        // marker is visible.
        id: "place-label-major",
        type: "symbol",
        source: "basemap",
        "source-layer": "place",
        filter: [
          "match",
          ["get", "class"],
          ["continent", "country"],
          true,
          false,
        ],
        layout: {
          "text-field": LABEL_FIELD,
          "text-font": TEXT_FONT,
          "text-size": ["interpolate", ["linear"], ["zoom"], 1, 9, 6, 13],
          "text-letter-spacing": 0.16,
          "text-transform": "uppercase",
          "text-max-width": 7,
        },
        paint: {
          "text-color": c.placeLabelMajor,
          "text-opacity": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 5, 0.85],
          "text-halo-color": c.labelHalo,
          "text-halo-width": 1.2,
        },
      },
      {
        // States only once the view is close enough to need them.
        id: "place-label-state",
        type: "symbol",
        source: "basemap",
        "source-layer": "place",
        minzoom: 5,
        filter: ["==", ["get", "class"], "state"],
        layout: {
          "text-field": LABEL_FIELD,
          "text-font": TEXT_FONT,
          "text-size": 10,
          "text-letter-spacing": 0.12,
          "text-transform": "uppercase",
          "text-max-width": 7,
        },
        paint: {
          "text-color": c.label,
          "text-halo-color": c.labelHalo,
          "text-halo-width": 1.2,
        },
      },
      {
        // City/town/village only earns screen space once the view has
        // zoomed in enough that a country-wide label sweep would otherwise
        // paper the whole map in place names.
        id: "place-label-minor",
        type: "symbol",
        source: "basemap",
        "source-layer": "place",
        minzoom: 5,
        filter: [
          "match",
          ["get", "class"],
          ["city", "town", "village"],
          true,
          false,
        ],
        layout: {
          "text-field": LABEL_FIELD,
          "text-font": TEXT_FONT_STRONG,
          "text-size": ["interpolate", ["linear"], ["zoom"], 5, 10, 14, 16],
          "text-letter-spacing": 0.06,
          "text-max-width": 8,
        },
        paint: {
          "text-color": c.placeLabel,
          "text-halo-color": c.labelHalo,
          "text-halo-width": 1.3,
        },
      },
    ],
  };
}

/**
 * Paint and layout changes apply as soon as the style itself is parsed. They
 * used to bail out on `isStyleLoaded()`, which is false whenever any tile is
 * still loading, so a toggle during a pan changed the button and not the map.
 */
export function applyMapTheme(map: MapLibreMap, theme: MapTheme) {
  const c = palette[theme];

  const set = (
    layer: string,
    property: Parameters<MapLibreMap["setPaintProperty"]>[1],
    value: unknown,
  ) => {
    if (map.getLayer(layer)) {
      map.setPaintProperty(layer, property, value as never);
    }
  };

  set("ground", "background-color", c.ground);
  set("water", "fill-color", c.water);
  set("waterway", "line-color", c.water);
  set("landcover-green", "fill-color", c.green);
  set("landuse-builtup", "fill-color", c.builtUp);
  set("road-minor", "line-color", c.roadMinor);
  set("road-major", "line-color", c.roadMajor);
  set("road-trunk", "line-color", c.roadTrunk);
  set("boundary", "line-color", c.boundary);
  set("street-label", "text-color", c.label);
  set("street-label", "text-halo-color", c.labelHalo);
  set("place-label-major", "text-color", c.placeLabelMajor);
  set("place-label-major", "text-halo-color", c.labelHalo);
  set("place-label-state", "text-color", c.label);
  set("place-label-state", "text-halo-color", c.labelHalo);
  set("place-label-minor", "text-color", c.placeLabel);
  set("place-label-minor", "text-halo-color", c.labelHalo);
  set("imagery", "raster-opacity", c.imageryOpacity);
  set("imagery", "raster-saturation", c.imagerySaturation);
  set("imagery", "raster-brightness-max", c.imageryBrightnessMax);
}

/** Opaque vector paint that would otherwise bury the imagery underneath it. */
const GROUND_COVER_LAYERS = [
  "landcover-green",
  "landuse-builtup",
  "water",
  "waterway",
];

export function setImageryVisible(map: MapLibreMap, visible: boolean) {
  if (!map.getLayer("imagery")) return;
  map.setLayoutProperty("imagery", "visibility", visible ? "visible" : "none");

  // The imagery sits at the bottom of the stack, so the vector fills have to
  // step aside or the visitor just sees the dark basemap again.
  for (const layer of GROUND_COVER_LAYERS) {
    if (map.getLayer(layer)) {
      map.setLayoutProperty(layer, "visibility", visible ? "none" : "visible");
    }
  }

  // Roads and labels stay, but they dim flat under imagery instead of using
  // their normal (sometimes zoom-interpolated) opacity.
  for (const layer of Object.keys(
    ROAD_NORMAL_OPACITY,
  ) as (keyof typeof ROAD_NORMAL_OPACITY)[]) {
    if (map.getLayer(layer)) {
      map.setPaintProperty(
        layer,
        "line-opacity",
        visible ? ROAD_IMAGERY_OPACITY : (ROAD_NORMAL_OPACITY[layer] as never),
      );
    }
  }
}
