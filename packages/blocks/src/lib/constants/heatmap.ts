export const EARTHQUAKES_URL = "https://maplibre.org/maplibre-gl-js/docs/assets/earthquakes.geojson";

export const HEATMAP_VIEW = { center: [-113, 43] as [number, number], zoom: 3.2, pitch: 24, minZoom: 1.2, maxZoom: 8 };

export const POINTS_FROM_ZOOM = 4.5;

export const HEATMAP_RAMP = [
  "color-mix(in oklab, var(--frte-intent-warning) 40%, transparent)",
  "color-mix(in oklab, var(--frte-intent-warning) 75%, transparent)",
  "var(--frte-intent-warning)",
  "color-mix(in oklab, var(--frte-intent-warning) 50%, var(--frte-intent-danger))",
  "var(--frte-intent-danger)",
] as const;
