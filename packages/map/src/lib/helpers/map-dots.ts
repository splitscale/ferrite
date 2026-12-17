import type * as GeoJSON from "geojson";
import {
  DOT_SIDES,
  FULL_CIRCLE_DEGREES,
  GLOBE_MAX_LATITUDE,
  HALF_CIRCLE_DEGREES,
  RADIANS_PER_DEGREE,
} from "@/lib/constants/map";

interface DotGrid {
  readonly spacing: number;
  readonly size: number;
  readonly isGlobe: boolean;
}

const DOT_SHAPE = Array.from({ length: DOT_SIDES + 1 }, (_, index) => {
  const angle = ((index % DOT_SIDES) * 2 * Math.PI) / DOT_SIDES;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});

function getRings(geometry: GeoJSON.Geometry | null): GeoJSON.Position[][] {
  if (geometry?.type === "Polygon") return geometry.coordinates;
  return geometry?.type === "MultiPolygon" ? geometry.coordinates.flat() : [];
}

function getCrossings({ latitude, rings }: { latitude: number; rings: GeoJSON.Position[][] }): number[] {
  const crossings = rings.flatMap((ring) =>
    ring.slice(1).flatMap(([endX = 0, endY = 0], index) => {
      const [startX = 0, startY = 0] = ring[index] ?? [];
      if (startY > latitude === endY > latitude) return [];
      return [startX + ((latitude - startY) * (endX - startX)) / (endY - startY)];
    }),
  );
  return crossings.sort((a, b) => a - b);
}

function toFlatLatitude(y: number): number {
  return (2 * Math.atan(Math.exp(y * RADIANS_PER_DEGREE))) / RADIANS_PER_DEGREE - HALF_CIRCLE_DEGREES / 2;
}

function getRowStep({ spacing, stretch }: { spacing: number; stretch: number }): number {
  return FULL_CIRCLE_DEGREES / (2 * Math.floor(HALF_CIRCLE_DEGREES / (spacing * stretch)) + 1);
}

function getDotPolygons({ rings, spacing, size, isGlobe }: DotGrid & { rings: GeoJSON.Position[][] }): GeoJSON.Position[][][] {
  if (spacing <= 0 || rings.length === 0) return [];
  const toLatitude = (y: number) => (isGlobe ? y : toFlatLatitude(y));
  const radius = (size * spacing) / 2;
  const rows = Math.floor(((isGlobe ? GLOBE_MAX_LATITUDE : HALF_CIRCLE_DEGREES) - radius) / spacing);

  return Array.from({ length: 2 * rows + 1 }, (_, row) => (row - rows) * spacing).flatMap((y) => {
    const latitude = toLatitude(y);
    const stretch = isGlobe ? 1 / Math.cos(latitude * RADIANS_PER_DEGREE) : 1;
    const step = isGlobe ? getRowStep({ spacing, stretch }) : spacing;
    const crossings = getCrossings({ latitude, rings });
    return crossings.flatMap((enter, index) => {
      const leave = crossings[index + 1];
      if (index % 2 === 1 || leave === undefined) return [];
      const first = Math.ceil(enter / step);
      const count = Math.max(0, Math.ceil(leave / step) - first);
      return Array.from({ length: count }, (_, column) => [
        DOT_SHAPE.map((corner) => [
          (first + column) * step + corner.x * radius * stretch,
          toLatitude(y + corner.y * radius),
        ]),
      ]);
    });
  });
}

export function toDotCollection<P extends GeoJSON.GeoJsonProperties>({
  data,
  ...grid
}: DotGrid & { data: GeoJSON.FeatureCollection<GeoJSON.Geometry, P> }): GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, P> {
  return {
    type: "FeatureCollection",
    features: data.features.map((feature) => ({
      type: "Feature",
      id: feature.id,
      properties: feature.properties,
      geometry: { type: "MultiPolygon", coordinates: getDotPolygons({ rings: getRings(feature.geometry), ...grid }) },
    })),
  };
}
