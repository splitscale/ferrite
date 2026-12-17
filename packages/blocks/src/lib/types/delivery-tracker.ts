import type { MapCoordinates } from "@splitscale/ferrite-map";

export type DeliveryMeal = { name: string; price: string; quantity: number };

export type DeliveryRoute = {
  durationSeconds: number;
  distanceMeters: number;
  coordinates: MapCoordinates[];
};
