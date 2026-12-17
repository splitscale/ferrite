import type { MapDotsProps } from "@splitscale/ferrite-map";

export type CountryProperties = {
  NAME_LONG: string;
  ISO_A2_EH: string;
};

export type WorldData = MapDotsProps<CountryProperties>["data"];
