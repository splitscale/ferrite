import { CIRCLE_SIDES, EARTH_RADIUS_KM, HALF_CIRCLE_DEGREES, RADIANS_PER_DEGREE } from "@/lib/constants/map";
import type { MapCoordinates, MapPosition } from "@/lib/types/map";

type Segment = readonly [MapCoordinates, MapCoordinates];

export function toCoordinates({ longitude, latitude }: MapPosition): MapCoordinates {
  return [longitude, latitude];
}

export function getDistanceKm([fromLongitude, fromLatitude]: MapCoordinates, [toLongitude, toLatitude]: MapCoordinates): number {
  const latitudeHalf = ((toLatitude - fromLatitude) * RADIANS_PER_DEGREE) / 2;
  const longitudeHalf = ((toLongitude - fromLongitude) * RADIANS_PER_DEGREE) / 2;
  const chord =
    Math.sin(latitudeHalf) ** 2 +
    Math.cos(fromLatitude * RADIANS_PER_DEGREE) * Math.cos(toLatitude * RADIANS_PER_DEGREE) * Math.sin(longitudeHalf) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(chord));
}

export function getLengthKm(coordinates: readonly MapCoordinates[]): number {
  return coordinates.slice(1).reduce((total, point, index) => total + getDistanceKm(coordinates[index] ?? point, point), 0);
}

export function getOffset({ from: [longitude, latitude], eastKm, northKm }: { from: MapCoordinates; eastKm: number; northKm: number }): MapCoordinates {
  const kmPerDegree = (Math.PI * EARTH_RADIUS_KM) / HALF_CIRCLE_DEGREES;
  return [longitude + eastKm / (kmPerDegree * Math.cos(latitude * RADIANS_PER_DEGREE)), latitude + northKm / kmPerDegree];
}

export function getCircle({ center, radiusKm }: { center: MapCoordinates; radiusKm: number }): MapCoordinates[] {
  return Array.from({ length: CIRCLE_SIDES + 1 }, (_, index) => {
    const angle = ((index % CIRCLE_SIDES) * 2 * Math.PI) / CIRCLE_SIDES;
    return getOffset({ from: center, eastKm: Math.cos(angle) * radiusKm, northKm: Math.sin(angle) * radiusKm });
  });
}

function getSegments(coordinates: readonly MapCoordinates[]): Segment[] {
  return coordinates.slice(1).map((point, index) => [coordinates[index] ?? point, point]);
}

export function closeRing(ring: readonly MapCoordinates[]): MapCoordinates[] {
  const [first] = ring;
  const last = ring.at(-1);
  if (!first || !last) return [];
  return first[0] === last[0] && first[1] === last[1] ? [...ring] : [...ring, first];
}

export function isInRing([longitude, latitude]: MapCoordinates, ring: readonly MapCoordinates[]): boolean {
  const crossings = getSegments(closeRing(ring)).filter(
    ([[startX, startY], [endX, endY]]) =>
      startY > latitude !== endY > latitude &&
      longitude < startX + ((latitude - startY) * (endX - startX)) / (endY - startY),
  );
  return crossings.length % 2 === 1;
}

function getTurn([a, b]: Segment, point: MapCoordinates): number {
  return Math.sign((b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]));
}

function doSegmentsCross(first: Segment, second: Segment): boolean {
  return getTurn(first, second[0]) !== getTurn(first, second[1]) && getTurn(second, first[0]) !== getTurn(second, first[1]);
}

export function isLineInRing(line: readonly MapCoordinates[], ring: readonly MapCoordinates[]): boolean {
  if (line.some((point) => isInRing(point, ring))) return true;
  const edges = getSegments(closeRing(ring));
  return getSegments(line).some((segment) => edges.some((edge) => doSegmentsCross(segment, edge)));
}
