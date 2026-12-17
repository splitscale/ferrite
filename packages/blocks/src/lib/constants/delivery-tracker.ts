import type { DeliveryMeal, DeliveryRoute } from "@/lib/types/delivery-tracker";

export const DELIVERY_MEALS: DeliveryMeal[] = [
  { name: "Spicy Tofu Grain Bowl", price: "$44.00", quantity: 1 },
  { name: "Herb Chicken Rice Box", price: "$58.00", quantity: 2 },
  { name: "Roasted Veggie Wrap", price: "$29.00", quantity: 1 },
];

export const DELIVERY_TOTAL = "$189.00";

export const DELIVERY_PROGRESS = 0.45;

export const DELIVERY_PADDING_PX = 72;

export const DELIVERY_ROUTE: DeliveryRoute = {
  durationSeconds: 202,
  distanceMeters: 1591,
  coordinates: [[-73.94448, 40.68842], [-73.94483, 40.68838], [-73.94491, 40.68837], [-73.94501, 40.68836], [-73.94766, 40.68805], [-73.94775, 40.68804], [-73.94784, 40.68803], [-73.9489, 40.68791], [-73.94906, 40.68789], [-73.94959, 40.68784], [-73.95093, 40.68768], [-73.95103, 40.68767], [-73.95114, 40.68765], [-73.95458, 40.68726], [-73.95468, 40.68724], [-73.9548, 40.68723], [-73.95675, 40.68701], [-73.95684, 40.687], [-73.95683, 40.68693], [-73.95671, 40.68634], [-73.9567, 40.68626], [-73.95669, 40.6862], [-73.95657, 40.68561], [-73.95655, 40.68553], [-73.95654, 40.68547], [-73.95642, 40.68487], [-73.9564, 40.6848], [-73.95651, 40.68479], [-73.95905, 40.6845], [-73.95913, 40.68449], [-73.95923, 40.68497]],
};
