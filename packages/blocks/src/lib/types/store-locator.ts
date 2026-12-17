import type { MapPosition } from "@splitscale/ferrite-map";

export type Store = MapPosition & {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  phone: string;
  hours: string;
  openNow: boolean;
};
