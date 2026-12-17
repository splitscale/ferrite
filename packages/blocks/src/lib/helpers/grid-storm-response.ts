import { cellToBoundary, cellToLatLng, polygonToCells } from "h3-js";
import { getDistanceKm, getLengthKm, type MapCoordinates } from "@splitscale/ferrite-map";
import { GRID_LINES, GRID_SUBSTATIONS } from "@/lib/constants/grid-storm-network";
import {
  CREW_TRAVEL_HOURS,
  CREWS_ON_CALL,
  CUSTOMERS_SERVED,
  DEFAULT_TRIM_THRESHOLD_M,
  GUST_GRID,
  HOURS_PER_SPAN,
  RESTORE_MINUTES,
  RISK_TIERS,
  RISK_WEIGHTS,
  STOP_WORK_GUST_KMH,
  STORM,
  STORM_HOURS,
  STORM_START,
  TRIM_THRESHOLD_M,
} from "@/lib/constants/grid-storm-response";
import type { AssessedLine, GustCell, RiskTier, TreeSpan, WorkOrder } from "@/lib/types/grid-storm-response";
import type { ActionCheck } from "@/lib/types/workspace";

const FULL_SCORE = 100;
const DECIMETERS = 10;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const RADIANS_PER_DEGREE = Math.PI / 180;
const STORM_TIMES = Array.from(
  { length: (STORM_HOURS.end - STORM_HOURS.start) / STORM_HOURS.step + 1 },
  (_, index) => STORM_HOURS.start + index * STORM_HOURS.step,
);

function clampRatio(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function getStormCenter(hour: number): MapCoordinates {
  const index = Math.max(1, STORM.path.findIndex((stop) => stop.hour >= hour));
  const from = STORM.path[index - 1];
  const to = STORM.path[index];
  if (!from || !to) throw new Error("The storm path needs two positions");
  const ratio = clampRatio((hour - from.hour) / (to.hour - from.hour));
  return [from.position[0] + (to.position[0] - from.position[0]) * ratio, from.position[1] + (to.position[1] - from.position[1]) * ratio];
}

export function getGustKmh({ position, hour }: { position: MapCoordinates; hour: number }): number {
  const center = getStormCenter(hour);
  const bearing = Math.atan2(position[1] - center[1], (position[0] - center[0]) * Math.cos(center[1] * RADIANS_PER_DEGREE));
  const rightSide = 1 + STORM.asymmetry * Math.cos(bearing);
  const distance = getDistanceKm(position, center) / rightSide;
  return STORM.calmGustKmh + (STORM.peakGustKmh - STORM.calmGustKmh) * Math.exp(-((distance / STORM.radiusKm) ** 2));
}

const [[west, south], [east, north]] = GUST_GRID.bounds;
const GUST_CELL_IDS = polygonToCells(
  [
    [south, west],
    [south, east],
    [north, east],
    [north, west],
  ],
  GUST_GRID.resolution,
);
const GUST_CELL_SHAPES = GUST_CELL_IDS.map((id) => {
  const [latitude, longitude] = cellToLatLng(id);
  return { id, center: [longitude, latitude] as MapCoordinates, coordinates: cellToBoundary(id, true).map(([x, y]): MapCoordinates => [x, y]) };
});

export function getGustCells(hour: number): GustCell[] {
  return GUST_CELL_SHAPES.map(({ id, center, coordinates }) => ({ id, coordinates, gustKmh: Math.round(getGustKmh({ position: center, hour })) }));
}

function getThreshold(kv: number): number {
  return TRIM_THRESHOLD_M[kv] ?? DEFAULT_TRIM_THRESHOLD_M;
}

const LINES = GRID_LINES.map((line) => {
  const coordinates = line.coordinates.map(([x, y]): MapCoordinates => [x, y]);
  const spans = line.spans.map(([segment, clearanceDm]): TreeSpan => {
    const from = coordinates[segment] ?? coordinates[0] ?? [0, 0];
    const to = coordinates[segment + 1] ?? from;
    return {
      id: `${line.id}-${segment + 1}`,
      lineId: line.id,
      longitude: (from[0] + to[0]) / 2,
      latitude: (from[1] + to[1]) / 2,
      clearanceM: clearanceDm / DECIMETERS,
      thresholdM: getThreshold(line.kv),
    };
  });
  const peakGustKmh = Math.max(...coordinates.flatMap((position) => STORM_TIMES.map((hour) => getGustKmh({ position, hour }))));
  return {
    id: line.id,
    kv: line.kv,
    coordinates,
    lengthKm: getLengthKm(coordinates),
    substationIds: [line.from, line.to].filter((id) => id !== null),
    spans,
    peakGustKmh,
  };
});

export const SUBSTATIONS = GRID_SUBSTATIONS;

export const SPANS = LINES.flatMap(({ spans }) => spans);

export function needsWork({ clearanceM, thresholdM }: TreeSpan): boolean {
  return clearanceM < thresholdM;
}

function getTier(score: number): RiskTier {
  if (score >= RISK_TIERS.high.minScore) return "high";
  return score >= RISK_TIERS.elevated.minScore ? "elevated" : "normal";
}

export function assessLines(trimmedSpanIds: ReadonlySet<string>): AssessedLine[] {
  return LINES.map((line) => {
    const openSpans = line.spans.filter((span) => needsWork(span) && !trimmedSpanIds.has(span.id));
    const shortfalls = openSpans.map(({ clearanceM, thresholdM }) => 1 - clearanceM / thresholdM);
    const clearance = shortfalls.length === 0 ? 0 : Math.max(...shortfalls);
    const gust = clampRatio((line.peakGustKmh - STOP_WORK_GUST_KMH) / (STORM.peakGustKmh - STOP_WORK_GUST_KMH));
    const score = Math.round(FULL_SCORE * (RISK_WEIGHTS.gust * gust + RISK_WEIGHTS.clearance * clearance) * (openSpans.length > 0 ? 1 : RISK_WEIGHTS.gust));
    const tightest = openSpans.length === 0 ? null : Math.min(...openSpans.map(({ clearanceM }) => clearanceM));
    return { ...line, openSpans, tightestM: tightest, score, tier: getTier(score) };
  });
}

export function getExposure(lines: readonly AssessedLine[]) {
  const substationIds = new Set(lines.filter(({ tier }) => tier !== "normal").flatMap(({ substationIds: ids }) => ids));
  const customers = SUBSTATIONS.filter(({ id }) => substationIds.has(id)).reduce((total, { customers: count }) => total + count, 0);
  const atRisk = lines.reduce((total, { score }) => total + score, 0) / Math.max(1, lines.length) / FULL_SCORE;
  return { customers, substations: substationIds.size, customerMinutes: customers * atRisk * RESTORE_MINUTES, saidiMinutes: (customers * atRisk * RESTORE_MINUTES) / CUSTOMERS_SERVED };
}

export function getStandDownHour({ lines, from }: { lines: readonly AssessedLine[]; from: number }): number | null {
  return (
    STORM_TIMES.find(
      (hour) => hour >= from && lines.some(({ coordinates }) => coordinates.some((position) => getGustKmh({ position, hour }) > STOP_WORK_GUST_KMH)),
    ) ?? null
  );
}

export function getSpanState({ span, trimmed, planned }: { span: TreeSpan; trimmed: ReadonlySet<string>; planned: ReadonlySet<string> }) {
  if (!needsWork(span) || trimmed.has(span.id)) return "clear";
  return planned.has(span.id) ? "planned" : "open";
}

export function getCrewsAvailable({ orders, hour }: { orders: readonly WorkOrder[]; hour: number }): number {
  return CREWS_ON_CALL - orders.filter((order) => order.hour <= hour && hour < order.finishHour).reduce((total, { crews }) => total + crews, 0);
}

export function getFinishedSpanIds({ orders, hour }: { orders: readonly WorkOrder[]; hour: number }): Set<string> {
  return new Set(orders.filter(({ finishHour }) => finishHour <= hour).flatMap(({ spanIds }) => spanIds));
}

export function planCrews({ spanCount, crews, startHour }: { spanCount: number; crews: number; startHour: number }) {
  const workHours = Math.ceil(spanCount / Math.max(1, crews)) * HOURS_PER_SPAN + CREW_TRAVEL_HOURS;
  return { workHours, finishHour: startHour + workHours };
}

export function formatStormTime(hour: number): string {
  const clock = STORM_START.hour + hour;
  const day = WEEKDAYS[(WEEKDAYS.indexOf(STORM_START.weekday) + Math.floor(clock / HOURS_PER_DAY)) % WEEKDAYS.length];
  const minutes = Math.round((clock % 1) * MINUTES_PER_HOUR);
  return `${day} ${String(Math.floor(clock) % HOURS_PER_DAY).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatStandDown(hour: number | null): string {
  return hour === null ? "Not expected" : formatStormTime(hour);
}

export function formatTick(hour: number): string {
  return formatStormTime(hour).slice(-5);
}

export function getDispatchChecks({
  spanCount,
  crews,
  available,
  finishHour,
  standDownHour,
}: {
  spanCount: number;
  crews: number;
  available: number;
  finishHour: number;
  standDownHour: number | null;
}): ActionCheck[] {
  return [
    { label: `${spanCount} spans under trim threshold`, isMet: spanCount > 0 },
    { label: `${crews} crews asked, ${available} of ${CREWS_ON_CALL} free now`, isMet: crews <= available },
    {
      label: standDownHour === null ? "Wind stays under 64 km/h" : `Done ${formatStormTime(finishHour)}, crews stand down ${formatStormTime(standDownHour)}`,
      isMet: standDownHour === null || finishHour <= standDownHour,
    },
  ];
}
