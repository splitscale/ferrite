import type { MapCoordinates, MapPosition } from "@splitscale/ferrite-map";
import type { RISK_TIERS } from "@/lib/constants/grid-storm-response";

export type RiskTier = keyof typeof RISK_TIERS;

export type Substation = MapPosition & { id: string; name: string; capacityMva: number };

export type VegetationSpan = {
  id: string;
  segment: number;
  clearanceM: number;
  species: string;
  growthMPerYear: number;
};

export type CriticalFacility = { name: string; kind: "Hospital" | "Water plant" | "Emergency operations"; segment: number };

export type FeederDefinition = {
  id: string;
  substationId: string;
  customers: number;
  yearsSinceTrim: number;
  pathKm: readonly (readonly [eastKm: number, northKm: number])[];
  spans: readonly VegetationSpan[];
  facilities: readonly CriticalFacility[];
};

export type Feeder = Omit<FeederDefinition, "pathKm" | "spans" | "facilities"> & {
  coordinates: MapCoordinates[];
  lengthKm: number;
  spans: (VegetationSpan & MapPosition)[];
  facilities: (CriticalFacility & MapPosition)[];
};

export type FeederRisk = { score: number; tier: RiskTier; peakGustKmh: number; openSpans: Feeder["spans"] };

export type AssessedFeeder = Feeder & FeederRisk;

export type GridLayer = "storm" | "feeders" | "substations";

export type GridLink = "spans" | "facilities";
