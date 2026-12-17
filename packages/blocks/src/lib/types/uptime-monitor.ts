import type { Intent } from "@splitscale/ferrite";
import type { MapPosition } from "@splitscale/ferrite-map";

export type EdgeStatus = "operational" | "degraded" | "down";

export type EdgeStatusMeta = { intent: Intent; summary: string };

export type EdgeNode = MapPosition & {
  id: string;
  city: string;
  region: string;
  status: EdgeStatus;
  latency: number;
  uptime: number;
};
