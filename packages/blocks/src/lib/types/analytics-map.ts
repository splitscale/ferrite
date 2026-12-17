import type { Intent } from "@splitscale/ferrite";
import type { MapPosition } from "@splitscale/ferrite-map";

export type AnalyticsCity = MapPosition & { city: string; users: number };

export type DeviceShare = { name: string; percent: number; intent: Intent };
