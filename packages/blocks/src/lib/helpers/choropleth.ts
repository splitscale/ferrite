import type { MapFillPaint } from "@splitscale/ferrite-map";
import { CHOROPLETH_RAMP, VISITORS_BY_COUNTRY } from "@/lib/constants/choropleth";
import type { WorldData } from "@/lib/types/world";

export type CountryVisitors = { NAME_LONG: string; visitors: number };

const RAMP_STOPS = [1, 35, 65, 100] as const;

export const COUNTRY_PAINT: MapFillPaint = {
  "fill-color": [
    "case",
    ["==", ["get", "visitors"], 0],
    "color-mix(in oklab, var(--frte-text-muted) 30%, var(--frte-surface))",
    ["boolean", ["feature-state", "hover"], false],
    "var(--frte-intent-warning)",
    [
      "interpolate",
      ["linear"],
      ["get", "visitors"],
      RAMP_STOPS[0],
      CHOROPLETH_RAMP[0],
      RAMP_STOPS[1],
      CHOROPLETH_RAMP[1],
      RAMP_STOPS[2],
      CHOROPLETH_RAMP[2],
      RAMP_STOPS[3],
      CHOROPLETH_RAMP[3],
    ],
  ],
};

export function toCountryVisitors(world: WorldData) {
  return {
    ...world,
    features: world.features.map((feature) => ({
      ...feature,
      properties: {
        NAME_LONG: feature.properties.NAME_LONG,
        visitors: VISITORS_BY_COUNTRY[feature.properties.NAME_LONG] ?? 0,
      },
    })),
  };
}
