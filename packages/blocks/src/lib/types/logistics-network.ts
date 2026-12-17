import type { MapPosition } from "@splitscale/ferrite-map";
import type { HUB_REGIONS, ROUTE_MODES, ROUTE_STATUSES } from "@/lib/constants/logistics-network";

export type HubRegion = keyof typeof HUB_REGIONS;

export type RouteMode = keyof typeof ROUTE_MODES;

export type RouteStatus = keyof typeof ROUTE_STATUSES;

export type NetworkFilter = HubRegion | RouteMode | RouteStatus;

export type LogisticsHub = MapPosition & {
  id: string;
  city: string;
  type: "primary" | "secondary";
  shipments: number;
  region: HubRegion;
};

export type LogisticsRoute = {
  from: string;
  to: string;
  mode: RouteMode;
  shipments: number;
  status: RouteStatus;
};
