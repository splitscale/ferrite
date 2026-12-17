import { getCircle, getDistanceKm, getLengthKm, getOffset, type MapCoordinates, type MapPosition } from "@splitscale/ferrite-map";
import {
  CLEARANCE_LIMIT_M,
  CREW_TRAVEL_HOURS,
  CREWS_AVAILABLE,
  CUSTOMERS_SERVED,
  GUST_BANDS,
  HOURS_PER_SPAN,
  RESTORE_MINUTES,
  RISK_TIERS,
  RISK_WEIGHTS,
  SAFE_CLEARANCE_M,
  STOP_WORK_GUST_KMH,
  STORM,
  STORM_CLOCK_START_HOUR,
  STORM_HOURS,
  SUBSTATIONS,
  TRIM_CYCLE_YEARS,
} from "@/lib/constants/grid-storm-response";
import type { AssessedFeeder, Feeder, FeederDefinition, FeederRisk, RiskTier } from "@/lib/types/grid-storm-response";
import type { ActionCheck } from "@/lib/types/workspace";

const FULL_SCORE = 100;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const STORM_TIMES = Array.from(
  { length: (STORM_HOURS.end - STORM_HOURS.start) / STORM_HOURS.step + 1 },
  (_, index) => STORM_HOURS.start + index * STORM_HOURS.step,
);

function clampRatio(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function getMidpoint([from, to]: readonly [MapCoordinates, MapCoordinates]): MapPosition {
  return { longitude: (from[0] + to[0]) / 2, latitude: (from[1] + to[1]) / 2 };
}

export function buildFeeder({ pathKm, spans, facilities, ...feeder }: FeederDefinition): Feeder {
  const substation = SUBSTATIONS.find(({ id }) => id === feeder.substationId);
  if (!substation) throw new Error(`Feeder ${feeder.id} has no substation`);
  const from: MapCoordinates = [substation.longitude, substation.latitude];
  const coordinates = pathKm.map(([eastKm, northKm]) => getOffset({ from, eastKm, northKm }));
  const locate = <Item extends { segment: number }>(item: Item) => ({
    ...item,
    ...getMidpoint([coordinates[item.segment] ?? from, coordinates[item.segment + 1] ?? from]),
  });
  return { ...feeder, coordinates, lengthKm: getLengthKm(coordinates), spans: spans.map(locate), facilities: facilities.map(locate) };
}

export function getStormCenter(hour: number): MapCoordinates {
  const next = STORM.path.findIndex((stop) => stop.hour >= hour);
  const to = STORM.path[Math.max(1, next)];
  const from = STORM.path[Math.max(1, next) - 1];
  if (!from || !to) throw new Error("The storm path needs two positions");
  const ratio = (hour - from.hour) / (to.hour - from.hour);
  return [
    from.position[0] + (to.position[0] - from.position[0]) * ratio,
    from.position[1] + (to.position[1] - from.position[1]) * ratio,
  ];
}

export function getGustKmh({ position, hour }: { position: MapCoordinates; hour: number }): number {
  const distance = getDistanceKm(position, getStormCenter(hour));
  return STORM.calmGustKmh + (STORM.peakGustKmh - STORM.calmGustKmh) * Math.exp(-((distance / STORM.radiusKm) ** 2));
}

function getBandRadiusKm(gustKmh: number): number {
  const share = (gustKmh - STORM.calmGustKmh) / (STORM.peakGustKmh - STORM.calmGustKmh);
  return STORM.radiusKm * Math.sqrt(-Math.log(share));
}

export function getGustZones(hour: number) {
  const center = getStormCenter(hour);
  return GUST_BANDS.map((band) => ({ ...band, coordinates: getCircle({ center, radiusKm: getBandRadiusKm(band.gustKmh) }) }));
}

function getPeakGust(feeder: Feeder): number {
  return Math.max(...feeder.coordinates.flatMap((position) => STORM_TIMES.map((hour) => getGustKmh({ position, hour }))));
}

function getTier(score: number): RiskTier {
  if (score >= RISK_TIERS.high.minScore) return "high";
  return score >= RISK_TIERS.elevated.minScore ? "elevated" : "normal";
}

function getRisk({ feeder, clearedSpanIds }: { feeder: Feeder; clearedSpanIds: ReadonlySet<string> }): FeederRisk {
  const openSpans = feeder.spans.filter(({ id }) => !clearedSpanIds.has(id));
  const tightest = Math.min(SAFE_CLEARANCE_M, ...openSpans.map(({ clearanceM }) => clearanceM));
  const peakGustKmh = getPeakGust(feeder);
  const gust = clampRatio((peakGustKmh - STOP_WORK_GUST_KMH) / (STORM.peakGustKmh - STOP_WORK_GUST_KMH));
  const clearance = 1 - tightest / SAFE_CLEARANCE_M;
  const trimAge = clampRatio(feeder.yearsSinceTrim / TRIM_CYCLE_YEARS);
  const score = Math.round(
    FULL_SCORE * (RISK_WEIGHTS.gust * gust + RISK_WEIGHTS.clearance * clearance + RISK_WEIGHTS.trimAge * trimAge),
  );
  return { score, tier: getTier(score), peakGustKmh, openSpans };
}

export function assessFeeders({
  feeders,
  clearedSpanIds,
}: {
  feeders: readonly Feeder[];
  clearedSpanIds: ReadonlySet<string>;
}): AssessedFeeder[] {
  return feeders
    .map((feeder) => ({ ...feeder, ...getRisk({ feeder, clearedSpanIds }) }))
    .sort((first, second) => second.score - first.score);
}

export function getExposure(feeders: readonly AssessedFeeder[]) {
  const customers = feeders.reduce((total, feeder) => total + feeder.customers, 0);
  const customerMinutes = feeders.reduce((total, { customers: count, score }) => total + (count * score * RESTORE_MINUTES) / FULL_SCORE, 0);
  return { customers, customerMinutes, saidiMinutes: customerMinutes / CUSTOMERS_SERVED };
}

export function isUrgent({ clearanceM }: { clearanceM: number }): boolean {
  return clearanceM < CLEARANCE_LIMIT_M;
}

export function getStandDownHour(feeders: readonly Feeder[]): number | null {
  return (
    STORM_TIMES.find((hour) =>
      feeders.some(({ coordinates }) => coordinates.some((position) => getGustKmh({ position, hour }) > STOP_WORK_GUST_KMH)),
    ) ?? null
  );
}

export function planCrews({ spanCount, crews, startHour }: { spanCount: number; crews: number; startHour: number }) {
  const workHours = (Math.ceil(spanCount / Math.max(1, crews)) * HOURS_PER_SPAN) + CREW_TRAVEL_HOURS;
  return { workHours, finishHour: startHour + workHours };
}

export function formatClock(hour: number): string {
  const clock = STORM_CLOCK_START_HOUR + hour;
  const day = clock >= HOURS_PER_DAY ? "Wed" : "Tue";
  const minutes = Math.round((clock % 1) * MINUTES_PER_HOUR);
  return `${day} ${String(Math.floor(clock) % HOURS_PER_DAY).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getDispatchChecks({
  spanCount,
  crews,
  finishHour,
  standDownHour,
}: {
  spanCount: number;
  crews: number;
  finishHour: number;
  standDownHour: number | null;
}): ActionCheck[] {
  return [
    { label: `At least one open span under ${CLEARANCE_LIMIT_M} m`, isMet: spanCount > 0 },
    { label: `${crews} of ${CREWS_AVAILABLE} tree crews available`, isMet: crews <= CREWS_AVAILABLE },
    {
      label:
        standDownHour === null
          ? "Wind stays under the stand-down limit"
          : `Done ${formatClock(finishHour)}, before stand-down at ${formatClock(standDownHour)}`,
      isMet: standDownHour === null || finishHour <= standDownHour,
    },
  ];
}
