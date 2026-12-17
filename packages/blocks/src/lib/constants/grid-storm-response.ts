import type { MapCoordinates, MapRampStop } from "@splitscale/ferrite-map";

export const GRID_VIEW = { center: [-82.22, 28.0] as MapCoordinates, zoom: 10.4 };

export const STORM_HOURS = { start: 0, end: 30, step: 0.5, tickEvery: 3 };

export const STORM_START = { weekday: "Tue", hour: 6 };

export const STORM = {
  path: [
    { hour: 0, position: [-83.25, 27.35] as MapCoordinates },
    { hour: 15, position: [-82.3, 28.0] as MapCoordinates },
    { hour: 30, position: [-81.4, 28.7] as MapCoordinates },
  ],
  peakGustKmh: 128,
  calmGustKmh: 25,
  radiusKm: 30,
  asymmetry: 0.22,
};

export const GUST_GRID = { resolution: 7, bounds: [[-82.62, 27.78], [-81.82, 28.24]] as [MapCoordinates, MapCoordinates] };

export const GUST_RAMP: MapRampStop[] = [
  [50, "color-mix(in oklab, var(--frte-intent-warning) 0%, transparent)"],
  [64, "color-mix(in oklab, var(--frte-intent-warning) 14%, transparent)"],
  [93, "color-mix(in oklab, var(--frte-intent-danger) 20%, transparent)"],
  [120, "color-mix(in oklab, var(--frte-intent-danger) 32%, transparent)"],
];

export const STOP_WORK_GUST_KMH = 64;

export const TRIM_THRESHOLD_M: Readonly<Record<number, number>> = { 69: 3, 115: 3.7, 230: 4.6 };

export const DEFAULT_TRIM_THRESHOLD_M = 3;

export const RISK_TIERS = {
  high: { label: "High", minScore: 65, color: "var(--frte-intent-danger)" },
  elevated: { label: "Elevated", minScore: 35, color: "var(--frte-intent-warning)" },
  normal: { label: "Normal", minScore: 0, color: "var(--frte-text-muted)" },
} as const;

export const RISK_WEIGHTS = { gust: 0.3, clearance: 0.7 };

export const HOURS_PER_SPAN = 4;

export const CREW_TRAVEL_HOURS = 1;

export const CREWS_ON_CALL = 8;

export const CUSTOMERS_SERVED = 840_000;

export const RESTORE_MINUTES = 300;
