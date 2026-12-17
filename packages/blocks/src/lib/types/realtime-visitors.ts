import type { MapPosition } from "@splitscale/ferrite-map";

export type VisitorCountry = MapPosition & {
  code: string;
  name: string;
  visitors: number;
  label?: "top" | "bottom";
};

export type VisitorSource = { name: string; visitors: number };

export type VisitorChange = { code: string; source: string; change: 1 | -1 };
