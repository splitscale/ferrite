import {
  AIRFRAMES,
  ALTITUDE_MAX,
  ALTITUDE_MIN_SPAN,
  ALTITUDE_SAMPLES,
  CARGO_STATES,
  CLIMB_JITTER,
  CORRIDORS,
  HEAVY_AIRFRAME,
  ID_DIGITS,
  KW_PER_CHARGER,
  SEED_MULTIPLIER,
  SEED_STATION_OFFSET,
  SPEED_MAX,
  SPEED_SAMPLES,
  STATE_WEIGHTS,
  STATION_ID_DIGITS,
  WALK_STEP,
  WORLD_HALF_EXTENT,
} from '@/lib/constants/fleet';
import type { DroneRow, DroneState, StationRow } from '@/lib/types/fleet';

const UINT32_RANGE = 4294967296;
const MULBERRY_INCREMENT = 0x6d2b79f5;
const PAYLOAD_LIGHT_KG = 8;
const PAYLOAD_HEAVY_KG = 40;
const PAYLOAD_PRECISION = 10;
const CHARGER_TOTALS = [4, 6, 8, 12] as const;
const BATTERY_FLOOR = 8;
const BATTERY_SPAN = 92;
const FULL_BATTERY = 100;
const INITIAL_FILL_FRACTION = 0.7;
const FULL_TURN_RAD = Math.PI * 2;
const HALF = 0.5;
const SHIFT_16 = 15;
const SHIFT_7 = 7;
const SHIFT_14 = 14;
const MIX_1 = 1;
const MIX_2 = 61;

export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + MULBERRY_INCREMENT) >>> 0;
    let mixed = Math.imul(state ^ (state >>> SHIFT_16), state | MIX_1);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> SHIFT_7), mixed | MIX_2)) ^ mixed;
    return ((mixed ^ (mixed >>> SHIFT_14)) >>> 0) / UINT32_RANGE;
  };
}

export function clamp({ value, min, max }: { value: number; min: number; max: number }): number {
  return Math.min(max, Math.max(min, value));
}

export function droneName(rowId: number): string {
  return `DRN-${String(rowId).padStart(ID_DIGITS, '0')}`;
}

function pickState(roll: number): DroneState {
  const picked = STATE_WEIGHTS.reduce<{ state: DroneState | null; remaining: number }>(
    (acc, [state, weight]) =>
      acc.state === null && acc.remaining < weight
        ? { state, remaining: acc.remaining }
        : { state: acc.state, remaining: acc.remaining - weight },
    { state: null, remaining: roll },
  );
  return picked.state ?? 'Grounded';
}

function randomWalk({ random, length }: { random: () => number; length: number }): number[] {
  const samples: number[] = [];
  let value = random() * SPEED_MAX;
  for (let index = 0; index < length; index += 1) {
    value = clamp({ value: value + (random() - HALF) * 2 * WALK_STEP, min: 0, max: SPEED_MAX });
    samples.push(value);
  }
  return samples;
}

function altitudeTrail({ random, start }: { random: () => number; start: number }): number[] {
  let value = start;
  return Array.from({ length: ALTITUDE_SAMPLES }, () => {
    value = clamp({ value: value + (random() - HALF) * 2 * CLIMB_JITTER * 3, min: 0, max: ALTITUDE_MAX });
    return value;
  });
}

export function createDroneRow(rowId: number): DroneRow {
  const random = createRandom(Math.imul(rowId + 1, SEED_MULTIPLIER));
  const airframe = AIRFRAMES[rowId % AIRFRAMES.length];
  const corridor = CORRIDORS[rowId % CORRIDORS.length];
  const name = droneName(rowId);
  const state = pickState(random());
  const z = random() * ALTITUDE_MAX * INITIAL_FILL_FRACTION;
  const payloadCap = airframe === HEAVY_AIRFRAME ? PAYLOAD_HEAVY_KG : PAYLOAD_LIGHT_KG;
  return {
    rowId,
    name,
    airframe,
    corridor,
    searchText: `${name} ${airframe} ${corridor}`.toLowerCase(),
    speeds: randomWalk({ random, length: SPEED_SAMPLES }),
    altitudes: altitudeTrail({ random, start: z }),
    x: (random() - HALF) * 2 * WORLD_HALF_EXTENT,
    y: (random() - HALF) * 2 * WORLD_HALF_EXTENT,
    z,
    dx: 0,
    dy: 0,
    dz: 0,
    heading: random() * FULL_TURN_RAD,
    climb: 0,
    actuation: random() * FULL_BATTERY,
    battery: BATTERY_FLOOR + random() * BATTERY_SPAN,
    payload: Math.round(random() * payloadCap * PAYLOAD_PRECISION) / PAYLOAD_PRECISION,
    payloadDelta: 0,
    state,
  };
}

export function createStationRow(rowId: number): StationRow {
  const random = createRandom(Math.imul(rowId + SEED_STATION_OFFSET, SEED_MULTIPLIER));
  const corridor = CORRIDORS[rowId % CORRIDORS.length].split(' ')[0];
  const chargersTotal = CHARGER_TOTALS[Math.floor(random() * CHARGER_TOTALS.length)];
  const chargersUsed = Math.floor(random() * (chargersTotal + 1));
  return {
    rowId,
    name: `${corridor}-PAD-${String(rowId + 1).padStart(STATION_ID_DIGITS, '0')}`,
    chargersUsed,
    chargersTotal,
    cargo: CARGO_STATES[Math.floor(random() * CARGO_STATES.length)],
    drawKw: chargersUsed * KW_PER_CHARGER,
    drawDelta: 0,
  };
}

export function altitudeScale(samples: readonly number[]): { min: number; max: number } {
  const low = Math.min(...samples);
  const high = Math.max(...samples);
  const padding = Math.max(0, ALTITUDE_MIN_SPAN - (high - low)) / 2;
  return { min: low - padding, max: high + padding };
}
