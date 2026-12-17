import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const OUTPUT = join(ROOT, "packages", "blocks", "src", "lib", "constants", "grid-storm-network.ts");
const OVERPASS_URL = process.env.OVERPASS_URL ?? "https://overpass-api.de/api/interpreter";
const BOX = "27.90,-82.40,28.10,-82.05";
const POWER_QUERY = `[out:json][timeout:150];(way["power"~"^(line|minor_line)$"](${BOX});way["power"="substation"](${BOX}););out geom tags;`;
const WOOD_QUERY = `[out:json][timeout:150];(way["natural"="wood"](${BOX});way["landuse"="forest"](${BOX}););out geom;`;
const MAX_ATTEMPTS = 5;
const RETRY_DELAY_MS = 20_000;
const KILOVOLT = 1000;
const DEFAULT_KV = 69;
const COORDINATE_DIGITS = 5;
const METERS_PER_DEGREE = 111_320;
const RADIANS_PER_DEGREE = Math.PI / 180;
const EDGE_METERS = 30;
const ENDPOINT_METERS = 450;
const SERVED_SUBSTATION_TYPES = new Set(["distribution", "transmission"]);
const CLEARANCE = { inside: { min: 0.6, max: 4.2 }, edge: { min: 2.4, max: 7.5 } };
const CUSTOMERS = { min: 3800, max: 14_500 };
const HASH_SEED = 2_166_136_261;
const HASH_PRIME = 16_777_619;
const HASH_RANGE = 2 ** 32;
const DECIMETERS = 10;

type Point = { lat: number; lon: number };
type Way = { id: number; tags?: Record<string, string>; geometry?: Point[] };
type Ring = { points: Point[]; minLat: number; maxLat: number; minLon: number; maxLon: number };

async function overpass(query: string, attempt = 1): Promise<Way[]> {
  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "ferrite-sample-data" },
    body: new URLSearchParams({ data: query }),
  });
  if (!response.ok && attempt < MAX_ATTEMPTS) {
    await Bun.sleep(RETRY_DELAY_MS * attempt);
    return overpass(query, attempt + 1);
  }
  if (!response.ok) throw new Error(`Overpass answered ${response.status} after ${attempt} attempts`);
  const { elements } = (await response.json()) as { elements: Way[] };
  return elements;
}

function hash(text: string): number {
  let value = HASH_SEED;
  for (const character of text) value = Math.imul(value ^ character.charCodeAt(0), HASH_PRIME);
  return (value >>> 0) / HASH_RANGE;
}

function between({ key, range }: { key: string; range: { min: number; max: number } }): number {
  return range.min + (range.max - range.min) * hash(key);
}

function meters(first: Point, second: Point): number {
  const dx = (second.lon - first.lon) * Math.cos(first.lat * RADIANS_PER_DEGREE);
  return Math.hypot(dx, second.lat - first.lat) * METERS_PER_DEGREE;
}

function round(value: number): number {
  return Number(value.toFixed(COORDINATE_DIGITS));
}

function toRing(points: Point[]): Ring {
  const lats = points.map(({ lat }) => lat);
  const lons = points.map(({ lon }) => lon);
  return { points, minLat: Math.min(...lats), maxLat: Math.max(...lats), minLon: Math.min(...lons), maxLon: Math.max(...lons) };
}

function isInside(point: Point, { points }: Ring): boolean {
  let inside = false;
  points.forEach((current, index) => {
    const previous = points[(index || points.length) - 1] ?? current;
    const crosses = current.lat > point.lat !== previous.lat > point.lat;
    if (crosses && point.lon < ((previous.lon - current.lon) * (point.lat - current.lat)) / (previous.lat - current.lat) + current.lon) {
      inside = !inside;
    }
  });
  return inside;
}

function distanceToEdge(point: Point, { points }: Ring): number {
  return Math.min(...points.map((corner) => meters(point, corner)));
}

function getTreeExposure({ point, rings }: { point: Point; rings: readonly Ring[] }): "inside" | "edge" | null {
  const margin = EDGE_METERS / METERS_PER_DEGREE;
  const near = rings.filter(
    (ring) => point.lat >= ring.minLat - margin && point.lat <= ring.maxLat + margin && point.lon >= ring.minLon - margin && point.lon <= ring.maxLon + margin,
  );
  if (near.some((ring) => isInside(point, ring))) return "inside";
  return near.some((ring) => distanceToEdge(point, ring) < EDGE_METERS) ? "edge" : null;
}

function getKv(voltage: string | undefined): number {
  const values = (voltage ?? "").split(";").map(Number).filter((value) => value > 0);
  return values.length > 0 ? Math.max(...values) / KILOVOLT : DEFAULT_KV;
}

function centroid(points: readonly Point[]): Point {
  return {
    lat: points.reduce((total, { lat }) => total + lat, 0) / points.length,
    lon: points.reduce((total, { lon }) => total + lon, 0) / points.length,
  };
}

const [power, woods] = [await overpass(POWER_QUERY), await overpass(WOOD_QUERY)];
const rings = woods.flatMap(({ geometry }) => (geometry && geometry.length > 2 ? [toRing(geometry)] : []));

const substations = power
  .filter(({ tags, geometry }) => tags?.power === "substation" && geometry && SERVED_SUBSTATION_TYPES.has((tags.substation ?? "").split(";")[0] ?? ""))
  .map((way, index) => {
    const center = centroid(way.geometry ?? []);
    const id = `S-${String(index + 1).padStart(2, "0")}`;
    return {
      id,
      kv: getKv(way.tags?.voltage),
      customers: Math.round(between({ key: id, range: CUSTOMERS }) / 10) * 10,
      longitude: round(center.lon),
      latitude: round(center.lat),
    };
  });

const nearestSubstation = (point: Point | undefined) => {
  if (!point) return null;
  const ranked = substations
    .map((substation) => ({ id: substation.id, distance: meters(point, { lat: substation.latitude, lon: substation.longitude }) }))
    .sort((first, second) => first.distance - second.distance);
  const [nearest] = ranked;
  return nearest && nearest.distance < ENDPOINT_METERS ? nearest.id : null;
};

const counters = new Map<number, number>();
const lines = power
  .filter(({ tags, geometry }) => (tags?.power === "line" || tags?.power === "minor_line") && geometry && geometry.length > 1)
  .map((way) => {
    const geometry = way.geometry ?? [];
    const kv = getKv(way.tags?.voltage);
    const number = (counters.get(kv) ?? 0) + 1;
    counters.set(kv, number);
    const id = `L${kv}-${String(number).padStart(3, "0")}`;
    const spans = geometry.slice(1).flatMap((point, index) => {
      const from = geometry[index] ?? point;
      const exposure = getTreeExposure({ point: { lat: (from.lat + point.lat) / 2, lon: (from.lon + point.lon) / 2 }, rings });
      if (!exposure) return [];
      const clearance = between({ key: `${id}-${index}`, range: CLEARANCE[exposure] });
      return [[index, Math.round(clearance * DECIMETERS)] as const];
    });
    return {
      id,
      kv,
      from: nearestSubstation(geometry[0]),
      to: nearestSubstation(geometry.at(-1)),
      coordinates: geometry.map(({ lon, lat }) => [round(lon), round(lat)]),
      spans,
    };
  });

const source = `import type { GridLineData, GridSubstationData } from "@/lib/types/grid-storm-response";

export const GRID_SUBSTATIONS: GridSubstationData[] = ${JSON.stringify(substations)};

export const GRID_LINES: GridLineData[] = ${JSON.stringify(lines)};
`;

await Bun.write(OUTPUT, source);
console.log(`${substations.length} substations, ${lines.length} lines, ${lines.reduce((total, { spans }) => total + spans.length, 0)} spans with trees`);
