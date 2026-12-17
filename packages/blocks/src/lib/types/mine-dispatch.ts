import type { MapCoordinates, MapPosition } from "@splitscale/ferrite-map";

export type ShovelId = "SH-01" | "SH-02";

export type Shovel = MapPosition & { id: ShovelId; name: string; road: MapCoordinates[] };

export type HaulTruck = { id: string; shovelId: ShovelId };

export type TruckState = "Queuing" | "Loading" | "Hauling" | "Dumping" | "Returning" | "Standing off";

export type TruckPosition = MapPosition & HaulTruck & { state: TruckState; payloadTonnes: number; speedKmh: number };

export type ShovelPerformance = {
  trucks: number;
  haulKm: number;
  cycleMinutes: number;
  queueMinutes: number;
  matchFactor: number;
  tonnesPerHour: number;
  litersPerTonne: number;
  kgCo2PerTonne: number;
};

export type MineLayer = "trucks" | "roads" | "pit" | "blast";
