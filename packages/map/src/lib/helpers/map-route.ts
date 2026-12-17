import type * as GeoJSON from "geojson";
import { RADIANS_PER_DEGREE } from "@/lib/constants/map";
import type { MapCoordinates, MapLinePaint, RouteLineStyle, RouteMeasure } from "@/lib/types/map";

interface RouteFraction {
  readonly coordinates: MapCoordinates[];
  readonly measure: RouteMeasure;
  readonly fraction: number;
}

function clampFraction(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

export function toLineFeature(coordinates: MapCoordinates[]): GeoJSON.Feature<GeoJSON.LineString> {
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "LineString", coordinates: coordinates.length < 2 ? [] : coordinates },
  };
}

export function measureRoute(coordinates: MapCoordinates[]): RouteMeasure {
  const cumulative = coordinates.reduce<number[]>((lengths, [longitude, latitude], index) => {
    const previous = coordinates[index - 1];
    if (!previous) return [0];
    const middleLatitude = ((previous[1] + latitude) / 2) * RADIANS_PER_DEGREE;
    const length = Math.hypot((longitude - previous[0]) * Math.cos(middleLatitude), latitude - previous[1]);
    lengths.push((lengths[index - 1] ?? 0) + length);
    return lengths;
  }, []);
  return { cumulative, total: cumulative.at(-1) ?? 0 };
}

function findSegment({ cumulative, distance }: { cumulative: readonly number[]; distance: number }): number {
  let low = 0;
  let high = cumulative.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if ((cumulative[middle] ?? 0) < distance) low = middle + 1;
    else high = middle;
  }
  return Math.min(Math.max(0, low - 1), cumulative.length - 2);
}

export function getPointAt({ coordinates, measure, fraction }: RouteFraction): MapCoordinates | null {
  const first = coordinates[0];
  if (!first) return null;
  if (coordinates.length === 1 || measure.total === 0) return first;
  const distance = measure.total * clampFraction(fraction);
  const index = findSegment({ cumulative: measure.cumulative, distance });
  const from = coordinates[index] ?? first;
  const to = coordinates[index + 1] ?? from;
  const start = measure.cumulative[index] ?? 0;
  const length = (measure.cumulative[index + 1] ?? start) - start;
  const ratio = length === 0 ? 0 : (distance - start) / length;
  return [from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio];
}

export function getTraveled({ coordinates, measure, fraction }: RouteFraction): MapCoordinates[] {
  const covered = clampFraction(fraction);
  if (coordinates.length < 2 || covered === 0 || measure.total === 0) return [];
  if (covered === 1) return coordinates;
  const index = findSegment({ cumulative: measure.cumulative, distance: measure.total * covered });
  const point = getPointAt({ coordinates, measure, fraction: covered });
  const traveled = coordinates.slice(0, index + 1);
  return point ? [...traveled, point] : traveled;
}

export function toLinePaint({ color, width, opacity, dashArray }: RouteLineStyle): MapLinePaint {
  return {
    "line-color": color,
    "line-width": width,
    "line-opacity": opacity,
    ...(dashArray ? { "line-dasharray": dashArray } : {}),
  };
}
