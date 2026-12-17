import { getDistanceKm, getLengthKm, getOffset, type MapCoordinates } from "@splitscale/ferrite-map";
import {
  BLAST,
  FUEL_LITERS_PER_MINUTE,
  HAUL,
  KG_CO2_PER_LITER,
  MAX_MATCH_FACTOR,
  PIT_BENCHES,
  PIT_CENTER_POINT,
  SHIFT_CLOCK_START,
  SHOVELS,
} from "@/lib/constants/mine-dispatch";
import type { HaulTruck, Shovel, ShovelId, ShovelPerformance, TruckPosition, TruckState } from "@/lib/types/mine-dispatch";
import type { ActionCheck } from "@/lib/types/workspace";

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const BENCH_SIDES = 48;
const QUEUE_SPACING_KM = 0.035;

type Phase = { state: TruckState; minutes: number; start: number; end: number };

export const BENCH_SHAPES = PIT_BENCHES.map(({ id, scaleKm }) => ({
  id,
  coordinates: Array.from({ length: BENCH_SIDES }, (_, index) => {
    const angle = (index / BENCH_SIDES) * 2 * Math.PI;
    return getOffset({ from: PIT_CENTER_POINT, eastKm: Math.cos(angle) * scaleKm.east, northKm: Math.sin(angle) * scaleKm.north });
  }),
}));

export function findShovel(id: ShovelId): Shovel {
  const shovel = SHOVELS.find((candidate) => candidate.id === id);
  if (!shovel) throw new Error(`Unknown shovel ${id}`);
  return shovel;
}

export function getPerformance({ shovel, trucks }: { shovel: Shovel; trucks: number }): ShovelPerformance {
  const haulKm = getLengthKm(shovel.road);
  const loadedMinutes = (haulKm / HAUL.loadedKmh) * MINUTES_PER_HOUR;
  const emptyMinutes = (haulKm / HAUL.emptyKmh) * MINUTES_PER_HOUR;
  const serviceMinutes = HAUL.spotMinutes + HAUL.loadMinutes;
  const travelCycle = serviceMinutes + loadedMinutes + HAUL.dumpMinutes + emptyMinutes;
  const cycleMinutes = Math.max(travelCycle, trucks * serviceMinutes);
  const queueMinutes = cycleMinutes - travelCycle;
  const idleMinutes = serviceMinutes + HAUL.dumpMinutes + queueMinutes;
  const liters =
    loadedMinutes * FUEL_LITERS_PER_MINUTE.loaded + emptyMinutes * FUEL_LITERS_PER_MINUTE.empty + idleMinutes * FUEL_LITERS_PER_MINUTE.idle;
  return {
    trucks,
    haulKm,
    cycleMinutes,
    queueMinutes,
    matchFactor: (trucks * serviceMinutes) / travelCycle,
    tonnesPerHour: trucks === 0 ? 0 : (HAUL.payloadTonnes * trucks * MINUTES_PER_HOUR) / cycleMinutes,
    litersPerTonne: liters / HAUL.payloadTonnes,
    kgCo2PerTonne: (liters * KG_CO2_PER_LITER) / HAUL.payloadTonnes,
  };
}

function getPointAlong({ road, ratio }: { road: readonly MapCoordinates[]; ratio: number }): MapCoordinates {
  let remainingKm = getLengthKm(road) * ratio;
  for (const [index, point] of road.slice(1).entries()) {
    const from = road[index] ?? point;
    const lengthKm = getDistanceKm(from, point);
    if (remainingKm <= lengthKm) {
      const share = lengthKm === 0 ? 0 : remainingKm / lengthKm;
      return [from[0] + (point[0] - from[0]) * share, from[1] + (point[1] - from[1]) * share];
    }
    remainingKm -= lengthKm;
  }
  return road.at(-1) ?? PIT_CENTER_POINT;
}

function getPhases({ haulKm, queueMinutes }: ShovelPerformance): Phase[] {
  const queueStart = Math.min(1, QUEUE_SPACING_KM / haulKm);
  return [
    { state: "Queuing", minutes: queueMinutes, start: queueStart, end: queueStart },
    { state: "Loading", minutes: HAUL.spotMinutes + HAUL.loadMinutes, start: 0, end: 0 },
    { state: "Hauling", minutes: (haulKm / HAUL.loadedKmh) * MINUTES_PER_HOUR, start: 0, end: 1 },
    { state: "Dumping", minutes: HAUL.dumpMinutes, start: 1, end: 1 },
    { state: "Returning", minutes: (haulKm / HAUL.emptyKmh) * MINUTES_PER_HOUR, start: 1, end: 0 },
  ];
}

export function doesRoadCrossBlast({ road }: Shovel): boolean {
  return road.some((point) => getDistanceKm(point, BLAST.center) < BLAST.personnelRadiusKm);
}

const SPEEDS: Readonly<Partial<Record<TruckState, number>>> = { Hauling: HAUL.loadedKmh, Returning: HAUL.emptyKmh };

type CyclePosition = { state: TruckState; ratio: number };

function getCyclePosition({ performance, elapsed }: { performance: ShovelPerformance; elapsed: number }): CyclePosition {
  let remaining = elapsed % performance.cycleMinutes;
  for (const { state, minutes, start, end } of getPhases(performance)) {
    if (remaining < minutes) return { state, ratio: start + (end - start) * (remaining / minutes) };
    remaining -= minutes;
  }
  return { state: "Loading", ratio: 0 };
}

function getStandOffShare(minute: number): number {
  const { clearFromMinute, allClearMinute, driveMinutes } = BLAST;
  if (minute <= clearFromMinute || minute >= allClearMinute + driveMinutes) return 0;
  return Math.min(1, (minute - clearFromMinute) / driveMinutes, (allClearMinute + driveMinutes - minute) / driveMinutes);
}

function getWorkedMinutes(minute: number): number {
  const { clearFromMinute, allClearMinute, driveMinutes } = BLAST;
  const pausedMinutes = allClearMinute + driveMinutes - clearFromMinute;
  return Math.min(minute, Math.max(clearFromMinute, minute - pausedMinutes));
}

export function getTruckPositions({
  trucks,
  minute,
  stoodOff,
}: {
  trucks: readonly HaulTruck[];
  minute: number;
  stoodOff: boolean;
}): TruckPosition[] {
  return SHOVELS.flatMap((shovel) => {
    const assigned = trucks.filter(({ shovelId }) => shovelId === shovel.id);
    const performance = getPerformance({ shovel, trucks: assigned.length });
    const isPaused = stoodOff && doesRoadCrossBlast(shovel);
    const share = isPaused ? getStandOffShare(minute) : 0;
    const workedMinutes = isPaused ? getWorkedMinutes(minute) : minute;
    return assigned.map((truck, index) => {
      const offset = (index * performance.cycleMinutes) / assigned.length;
      const cycle = getCyclePosition({ performance, elapsed: workedMinutes + offset });
      const standOffRatio = BLAST.standOffRatio + (index * QUEUE_SPACING_KM) / performance.haulKm;
      const ratio = cycle.ratio + (standOffRatio - cycle.ratio) * share;
      const state = share > 0 ? "Standing off" : cycle.state;
      const [longitude, latitude] = getPointAlong({ road: shovel.road, ratio });
      const isLoaded = cycle.state === "Hauling" || cycle.state === "Dumping";
      return { ...truck, longitude, latitude, state, payloadTonnes: isLoaded ? HAUL.payloadTonnes : 0, speedKmh: SPEEDS[state] ?? 0 };
    });
  });
}

export function isInBlastZone({ longitude, latitude }: { longitude: number; latitude: number }): boolean {
  return getDistanceKm([longitude, latitude], BLAST.center) < BLAST.personnelRadiusKm;
}

export function formatShiftTime(minute: number): string {
  const total = SHIFT_CLOCK_START.hour * MINUTES_PER_HOUR + SHIFT_CLOCK_START.minute + minute;
  const hours = Math.floor(total / MINUTES_PER_HOUR) % HOURS_PER_DAY;
  return `${String(hours).padStart(2, "0")}:${String(Math.floor(total % MINUTES_PER_HOUR)).padStart(2, "0")}`;
}

export function getReassignChecks({ truck, target, targetTrucks }: { truck: TruckPosition; target: Shovel; targetTrucks: number }): ActionCheck[] {
  const { matchFactor } = getPerformance({ shovel: target, trucks: targetTrucks + 1 });
  return [
    { label: `${target.name} is not its current shovel`, isMet: truck.shovelId !== target.id },
    { label: truck.payloadTonnes > 0 ? `${truck.id} is loaded, wait until it dumps` : `${truck.id} is empty`, isMet: truck.payloadTonnes === 0 },
    { label: `Match factor ${matchFactor.toFixed(2)} at ${target.name}, limit ${MAX_MATCH_FACTOR}`, isMet: matchFactor <= MAX_MATCH_FACTOR },
  ];
}

export function getBlastChecks({ inside, stoodOff, minute }: { inside: readonly TruckPosition[]; stoodOff: boolean; minute: number }): ActionCheck[] {
  return [
    { label: stoodOff ? "Stand-off order sent to every cab" : "Stand-off order not sent", isMet: stoodOff },
    {
      label: inside.length === 0 ? "No truck in the zone at fire time" : `In the zone at fire time: ${inside.map(({ id }) => id).join(", ")}`,
      isMet: inside.length === 0,
    },
    { label: `Armed before ${formatShiftTime(BLAST.fireMinute)}`, isMet: minute < BLAST.fireMinute },
  ];
}
