import type { MapCoordinates, MapPosition } from "@splitscale/ferrite-map";
import type { RISK_TIERS } from "@/lib/constants/grid-storm-response";

export type RiskTier = keyof typeof RISK_TIERS;

export type GridSubstationData = { id: string; kv: number; customers: number; longitude: number; latitude: number };

export type GridLineData = {
  id: string;
  kv: number;
  from: string | null;
  to: string | null;
  coordinates: [number, number][];
  spans: (readonly [segment: number, clearanceDm: number])[];
};

export type TreeSpan = MapPosition & { id: string; lineId: string; clearanceM: number; thresholdM: number };

export type AssessedLine = {
  id: string;
  kv: number;
  coordinates: MapCoordinates[];
  lengthKm: number;
  substationIds: string[];
  spans: TreeSpan[];
  openSpans: TreeSpan[];
  peakGustKmh: number;
  tightestM: number | null;
  score: number;
  tier: RiskTier;
};

export type GustCell = { id: string; coordinates: MapCoordinates[]; gustKmh: number };

export type GridLayer = "lines" | "spans" | "substations" | "gusts";

export type WorkOrder = { reference: string; spanIds: string[]; crews: number; hour: number; finishHour: number };
