import type * as GeoJSON from "geojson";
import type { MapCoordinates } from "@/lib/types/map";
import type { MapLineDatum, MapScaleUnit, MapTrackDatum, MapTrackPoint, MapZoneDatum } from "@/lib/types/map-operations";
import { closeRing, toCoordinates } from "@/lib/helpers/map-geometry";

const SCALE_STEPS = [5, 2, 1] as const;
const DECIMAL = 10;
const SCALE_UNITS = {
  metric: { large: { name: "km", meters: 1000 }, small: { name: "m", meters: 1 } },
  imperial: { large: { name: "mi", meters: 1609.344 }, small: { name: "ft", meters: 0.3048 } },
  nautical: { large: { name: "nmi", meters: 1852 }, small: { name: "m", meters: 1 } },
} as const;

export function toLineCollection(lines: readonly MapLineDatum[]): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return {
    type: "FeatureCollection",
    features: lines.map(({ coordinates, ...properties }) => ({
      type: "Feature",
      properties,
      geometry: { type: "LineString", coordinates },
    })),
  };
}

export function toZoneCollection(zones: readonly MapZoneDatum[]): GeoJSON.FeatureCollection<GeoJSON.Polygon> {
  return {
    type: "FeatureCollection",
    features: zones.map(({ coordinates, ...properties }) => ({
      type: "Feature",
      properties,
      geometry: { type: "Polygon", coordinates: [closeRing(coordinates)] },
    })),
  };
}

function interpolatePoint({ from, to, time }: { from: MapTrackPoint; to: MapTrackPoint; time: number }): MapTrackPoint {
  const ratio = to.time === from.time ? 0 : (time - from.time) / (to.time - from.time);
  const mix = (start: number, end: number) => start + (end - start) * ratio;
  return {
    longitude: mix(from.longitude, to.longitude),
    latitude: mix(from.latitude, to.latitude),
    value: mix(from.value, to.value),
    time,
  };
}

export function getTrackPointAt({ points, time }: { points: readonly MapTrackPoint[]; time: number }): MapTrackPoint | null {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return null;
  if (time <= first.time) return first;
  if (time >= last.time) return last;
  const next = points.findIndex((point) => point.time > time);
  const from = points[next - 1];
  const to = points[next];
  return from && to ? interpolatePoint({ from, to, time }) : last;
}

export function getTrackUntil({ points, until }: { points: readonly MapTrackPoint[]; until: number }): MapTrackPoint[] {
  const first = points[0];
  if (!first || until < first.time) return [];
  const passed = points.filter(({ time }) => time <= until);
  const head = getTrackPointAt({ points, time: until });
  return head && head.time > (passed.at(-1)?.time ?? until) ? [...passed, head] : passed;
}

export function toTrackCollection({ tracks, until }: { tracks: readonly MapTrackDatum[]; until: number }): GeoJSON.FeatureCollection {
  const features = tracks.flatMap(({ id, points }): GeoJSON.Feature[] => {
    const visible = getTrackUntil({ points, until });
    const segments = visible.slice(1).map((point, index): GeoJSON.Feature => {
      const from = visible[index] ?? point;
      return {
        type: "Feature",
        properties: { id, value: (from.value + point.value) / 2 },
        geometry: { type: "LineString", coordinates: [toCoordinates(from), toCoordinates(point)] },
      };
    });
    const vertices = visible.map((point): GeoJSON.Feature => ({
      type: "Feature",
      properties: { id, value: point.value },
      geometry: { type: "Point", coordinates: toCoordinates(point) },
    }));
    return [...segments, ...vertices];
  });
  return { type: "FeatureCollection", features };
}

export function toDraftCollection({ points, cursor }: { points: readonly MapCoordinates[]; cursor: MapCoordinates | null }): GeoJSON.FeatureCollection {
  const outline = cursor ? [...points, cursor] : [...points];
  const vertices = points.map((coordinates): GeoJSON.Feature => ({
    type: "Feature",
    properties: {},
    geometry: { type: "Point", coordinates },
  }));
  if (outline.length < 2) return { type: "FeatureCollection", features: vertices };
  const shape: GeoJSON.Feature = {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [closeRing(outline)] },
  };
  return { type: "FeatureCollection", features: [shape, ...vertices] };
}

function getRoundDistance(distance: number): number {
  const magnitude = DECIMAL ** Math.floor(Math.log10(distance));
  const step = SCALE_STEPS.find((candidate) => candidate * magnitude <= distance) ?? 1;
  return step * magnitude;
}

export function getScale({ metersPerPixel, maxWidth, unit }: { metersPerPixel: number; maxWidth: number; unit: MapScaleUnit }) {
  const maxMeters = metersPerPixel * maxWidth;
  const { large, small } = SCALE_UNITS[unit];
  const { name, meters } = maxMeters >= large.meters ? large : small;
  const distance = getRoundDistance(maxMeters / meters);
  return { label: `${distance.toLocaleString("en-US")} ${name}`, width: (distance * meters) / metersPerPixel };
}
