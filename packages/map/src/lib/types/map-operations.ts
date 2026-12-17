import type { MapCoordinates, MapPosition } from "@/lib/types/map";

export type MapLineDatum = { id: string | number; coordinates: MapCoordinates[] };

export type MapZoneDatum = { id: string | number; coordinates: MapCoordinates[] };

export type MapTrackPoint = MapPosition & { value: number; time: number };

export type MapTrackDatum = { id: string | number; points: MapTrackPoint[] };

export type MapRampStop = readonly [value: number, color: string];

export type MapScaleUnit = "metric" | "imperial" | "nautical";

export type MapHistogramBucket = { value: string; label: string; count: number };
