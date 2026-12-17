import type { MapPosition } from "@splitscale/ferrite-map";

export type VisitorCity = MapPosition & { city: string; visitors: number };
