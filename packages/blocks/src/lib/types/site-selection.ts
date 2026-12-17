import type { MapCoordinates, MapPosition } from "@splitscale/ferrite-map";

export type Store = MapPosition & { id: string; name: string; areaSqFt: number };

export type Candidate = Store & { rentPerSqFt: number; fitOutCost: number; leaseYears: number };

export type DemandCell = {
  id: string;
  center: MapCoordinates;
  coordinates: MapCoordinates[];
  households: number;
  medianIncome: number;
  demand: number;
};

export type CapturedCell = DemandCell & { share: number };

export type SiteForecast = {
  candidate: Candidate;
  sales: number;
  salesPerSqFt: number;
  transferred: number;
  cannibalization: number;
  netNewSales: number;
  paybackYears: number;
  transfers: { store: Store; lost: number }[];
  cells: CapturedCell[];
};

export type SiteLayer = "demand" | "stores" | "competitors" | "candidates";

export type CellMeasure = "demand" | "income" | "share";
