import type { CircleLayerSpecification, ExpressionSpecification, SymbolLayerSpecification } from "maplibre-gl";
import {
  CLUSTER_OPACITY,
  CLUSTER_SIZES_PX,
  CLUSTER_STROKE_PX,
  CLUSTER_TEXT_PX,
  FULL_CIRCLE_DEGREES,
  HALF_CIRCLE_DEGREES,
  MAP_LABEL_FONT,
  POINT_RADIUS_PX,
  POINT_STROKE_PX,
} from "@/lib/constants/map";
import type { MapColors, MapCoordinates } from "@/lib/types/map";

type Steps<Value> = readonly [Value, Value, Value];

interface ClusterLayerQuery {
  readonly id: string;
  readonly sourceId: string;
  readonly colors: MapColors;
}

function stepByCount({ steps, thresholds }: { steps: Steps<string | number>; thresholds: [number, number] }): ExpressionSpecification {
  return ["step", ["get", "point_count"], steps[0], thresholds[0], steps[1], thresholds[1], steps[2]];
}

export function getClusterLayer({
  id,
  sourceId,
  colors,
  clusterColors,
  thresholds,
}: ClusterLayerQuery & { clusterColors: Steps<string>; thresholds: [number, number] }): CircleLayerSpecification {
  return {
    id,
    type: "circle",
    source: sourceId,
    filter: ["has", "point_count"],
    paint: {
      "circle-color": stepByCount({ steps: clusterColors, thresholds }),
      "circle-radius": stepByCount({ steps: CLUSTER_SIZES_PX, thresholds }),
      "circle-stroke-width": CLUSTER_STROKE_PX,
      "circle-stroke-color": colors.onIntent,
      "circle-opacity": CLUSTER_OPACITY,
    },
  };
}

export function getClusterCountLayer({
  id,
  sourceId,
  colors,
  font = MAP_LABEL_FONT,
}: ClusterLayerQuery & { font?: string[] }): SymbolLayerSpecification {
  return {
    id,
    type: "symbol",
    source: sourceId,
    filter: ["has", "point_count"],
    layout: { "text-field": "{point_count_abbreviated}", "text-font": font, "text-size": CLUSTER_TEXT_PX },
    paint: { "text-color": colors.onIntent },
  };
}

export function getPointLayer({ id, sourceId, colors, pointColor }: ClusterLayerQuery & { pointColor: string }): CircleLayerSpecification {
  return {
    id,
    type: "circle",
    source: sourceId,
    filter: ["!", ["has", "point_count"]],
    paint: {
      "circle-color": pointColor,
      "circle-radius": POINT_RADIUS_PX,
      "circle-stroke-width": POINT_STROKE_PX,
      "circle-stroke-color": colors.onIntent,
    },
  };
}

export function toNearestCopy({ coordinates, longitude }: { coordinates: MapCoordinates; longitude: number }): MapCoordinates {
  const [pointLongitude, latitude] = coordinates;
  const turns = Math.round((longitude - pointLongitude) / FULL_CIRCLE_DEGREES);
  return Math.abs(longitude - pointLongitude) > HALF_CIRCLE_DEGREES
    ? [pointLongitude + turns * FULL_CIRCLE_DEGREES, latitude]
    : coordinates;
}
