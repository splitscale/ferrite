import type * as GeoJSON from "geojson";
import { ARC_HIT_MIN_WIDTH_PX, ARC_HIT_PADDING_PX, ARC_MIN_SAMPLES, FULL_CIRCLE_DEGREES, HALF_CIRCLE_DEGREES } from "@/lib/constants/map";
import type { MapArcDatum, MapCoordinates, MapLinePaint } from "@/lib/types/map";

interface ArcShape {
  readonly curvature: number;
  readonly samples: number;
}

function unwrapLongitude({ from, to }: { from: number; to: number }): number {
  const delta = to - from;
  if (delta > HALF_CIRCLE_DEGREES) return to - FULL_CIRCLE_DEGREES;
  return delta < -HALF_CIRCLE_DEGREES ? to + FULL_CIRCLE_DEGREES : to;
}

function getArcCoordinates({ from, to, curvature, samples }: ArcShape & Pick<MapArcDatum, "from" | "to">): MapCoordinates[] {
  const [startX, startY] = from;
  const endX = unwrapLongitude({ from: startX, to: to[0] });
  const endY = to[1];
  const dx = endX - startX;
  const dy = endY - startY;
  if (curvature === 0 || (dx === 0 && dy === 0)) return [from, [endX, endY]];

  const controlX = (startX + endX) / 2 - dy * curvature;
  const controlY = (startY + endY) / 2 + dx * curvature;
  const segments = Math.max(ARC_MIN_SAMPLES, Math.floor(samples));
  return Array.from({ length: segments + 1 }, (_, index) => {
    const t = index / segments;
    const rest = 1 - t;
    return [
      rest * rest * startX + 2 * rest * t * controlX + t * t * endX,
      rest * rest * startY + 2 * rest * t * controlY + t * t * endY,
    ];
  });
}

export function toArcCollection({
  arcs,
  ...shape
}: ArcShape & { arcs: readonly MapArcDatum[] }): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return {
    type: "FeatureCollection",
    features: arcs.map(({ from, to, ...properties }) => ({
      type: "Feature",
      properties,
      geometry: { type: "LineString", coordinates: getArcCoordinates({ from, to, ...shape }) },
    })),
  };
}

export function getArcHitWidth(width: MapLinePaint["line-width"]): number {
  const base = typeof width === "number" ? width : ARC_HIT_MIN_WIDTH_PX;
  return Math.max(base + ARC_HIT_PADDING_PX, ARC_HIT_MIN_WIDTH_PX);
}
