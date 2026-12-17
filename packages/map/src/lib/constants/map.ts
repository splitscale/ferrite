import type { StyleSpecification } from "maplibre-gl";
import type { MapCoordinates, MapLineLayout } from "@/lib/types/map";

export const MAP_STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/positron",
} as const;

export const DIM_STYLE = {
  sourceFloor: 0.55,
  floor: 0.17,
  ceiling: 0.4,
  curve: 1.6,
  saturation: 0.3,
  textLightness: 0.98,
  textContrast: 0.45,
  haloLightness: 0.2,
};

export const MAP_WORKER_URL = "https://unpkg.com/maplibre-gl@{version}/dist/maplibre-gl-worker.mjs";

export const MAP_LABEL_FONT = ["Noto Sans Regular"];

export const MAP_COLOR_TOKENS = {
  primary: "var(--frte-intent-primary)",
  primaryHover: "var(--frte-intent-primary-hover)",
  primaryActive: "var(--frte-intent-primary-active)",
  success: "var(--frte-intent-success)",
  warning: "var(--frte-intent-warning)",
  danger: "var(--frte-intent-danger)",
  onIntent: "var(--frte-on-intent)",
  text: "var(--frte-text)",
  textMuted: "var(--frte-text-muted)",
  surface: "var(--frte-surface)",
  surfaceRaised: "var(--frte-surface-raised)",
  border: "var(--frte-border)",
  borderStrong: "var(--frte-border-strong)",
  land: "color-mix(in oklab, var(--frte-text-muted) 30%, var(--frte-surface))",
} as const;

export const BLANK_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "background", type: "background", paint: { "background-color": "rgba(0, 0, 0, 0)" } }],
};

export const BLANK_GLOBE_STYLE: StyleSpecification = {
  ...BLANK_STYLE,
  projection: { type: "globe" },
  layers: [{ id: "background", type: "background", paint: { "background-color": "rgba(128, 128, 128, 0.12)" } }],
};

export const ZOOM_DURATION_MS = 300;
export const LOCATE_DURATION_MS = 1500;
export const LOCATE_TIMEOUT_MS = 10_000;
export const LOCATE_ZOOM = 14;
export const POPUP_OFFSET_PX = 16;
export const FULL_CIRCLE_DEGREES = 360;
export const HALF_CIRCLE_DEGREES = 180;
export const RADIANS_PER_DEGREE = Math.PI / HALF_CIRCLE_DEGREES;

export const ROUND_LINE_LAYOUT: MapLineLayout = { "line-join": "round", "line-cap": "round" };

export const ROUTE_WIDTH_PX = 4;
export const ROUTE_OPACITY = 1;
export const EMPTY_COORDINATES: MapCoordinates[] = [];

export const ARC_CURVATURE = 0.2;
export const ARC_SAMPLES = 64;
export const ARC_MIN_SAMPLES = 2;
export const ARC_WIDTH_PX = 4;
export const ARC_OPACITY = 1;
export const ARC_HIT_MIN_WIDTH_PX = 12;
export const ARC_HIT_PADDING_PX = 6;

export const OUTLINE_WIDTH_PX = 1;
export const SELECTED_OUTLINE_WIDTH_PX = 3;
export const SELECTED_CASING_PX = 4;
export const ZONE_OPACITY = 0.25;
export const TRACK_DIMMED_OPACITY = 0.5;
export const TRACK_VERTEX_RADIUS_PX = 2.5;
export const TRACK_VERTEX_STROKE_PX = 1;

export const EARTH_RADIUS_KM = 6371.0088;
export const CIRCLE_SIDES = 64;
export const POLYGON_MIN_POINTS = 3;
export const SCALE_MAX_WIDTH_PX = 96;
export const PLAYBACK_INTERVAL_MS = 600;

export const CLUSTER_MAX_ZOOM = 14;
export const CLUSTER_RADIUS_PX = 50;
export const CLUSTER_THRESHOLDS: [number, number] = [100, 750];
export const CLUSTER_SIZES_PX = [20, 30, 40] as const;
export const CLUSTER_OPACITY = 0.85;
export const CLUSTER_STROKE_PX = 1;
export const CLUSTER_TEXT_PX = 12;
export const POINT_RADIUS_PX = 5;
export const POINT_STROKE_PX = 2;

export const DOT_SPACING_DEGREES = 3;
export const DOT_SIZE_RATIO = 0.6;
export const DOT_SIDES = 16;
export const GLOBE_MAX_LATITUDE = 85;
