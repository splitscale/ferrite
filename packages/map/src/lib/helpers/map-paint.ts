import type { ExpressionSpecification } from "maplibre-gl";
import type { MapRampStop } from "@/lib/types/map-operations";

export function isSelected(ids: readonly (string | number)[]): ExpressionSpecification {
  return ["in", ["get", "id"], ["literal", [...ids]]];
}

export function rampBy({ property, stops }: { property: string; stops: readonly MapRampStop[] }): ExpressionSpecification {
  return ["interpolate", ["linear"], ["get", property], ...stops.flat()] as ExpressionSpecification;
}

export function colorBy<Key extends string>({
  property,
  colors,
  fallback,
}: {
  property: string;
  colors: Readonly<Record<Key, string>>;
  fallback: string;
}): ExpressionSpecification {
  return ["match", ["get", property], ...Object.entries<string>(colors).flat(), fallback] as unknown as ExpressionSpecification;
}
