import {
  ACTUATION_CHANCE,
  ACTUATION_STEP,
  ALTITUDE_MAX,
  AXIS_TOUCH_CHANCE,
  BATTERY_CHANCE,
  BATTERY_DRAIN,
  CARGO_STATES,
  CHARGE_RATE,
  CLIMB_JITTER,
  DEFAULT_RATE,
  DROPOUT_CEILING,
  DROPOUT_CHANCE,
  HOVER_SPEED_FACTOR,
  KW_PER_CHARGER,
  MAX_CLIMB,
  MAX_FRAME_GAP_MS,
  MAX_SPEED_MPS,
  MAX_TURN_RAD,
  MOVING_STATES,
  MS_PER_SECOND,
  SPEED_MAX,
  SPIKE_CHANCE,
  SPIKE_FLOOR,
  STATION_CARGO_CHANCE,
  STATION_CHARGER_CHANCE,
  STATION_DRAW_STEP,
  STATION_ROWS_PER_TICK,
  STATION_TICK_MS,
  STEP_SECONDS,
  SURGE_FLOOR,
  WALK_STEP,
  WORLD_HALF_EXTENT,
} from '@/lib/constants/fleet';
import { clamp } from '@/lib/helpers/fleet-data';
import type {
  DroneColumnId,
  DroneRow,
  DroneStore,
  StationColumnId,
  StationRow,
  StationStore,
  StreamState,
} from '@/lib/types/fleet';
import type { CanvasGridFrame } from '@splitscale/ferrite-grid';

const NO_COLUMNS: readonly never[] = [];
const HALF = 0.5;
const UPDATE_ATTEMPTS = 6;
const FULL = 100;
const TURN_AROUND_RAD = Math.PI;

interface FrameInput<Store> {
  readonly store: Store;
  readonly stream: StreamState;
  readonly frame: CanvasGridFrame;
}

export function createStreamState(): StreamState {
  return { paused: false, rate: DEFAULT_RATE, budget: 0, lastNow: 0, spikeFrames: 0, stationLastTick: 0 };
}

function signedRandom(): number {
  return (Math.random() - HALF) * 2;
}

function pushSample({ samples, value }: { samples: number[]; value: number }): void {
  samples.shift();
  samples.push(value);
}

function nextSpeed(last: number): number {
  const roll = Math.random();
  if (roll < SPIKE_CHANCE) return SPIKE_FLOOR + Math.random() * (SPEED_MAX - SPIKE_FLOOR);
  if (roll < SPIKE_CHANCE + DROPOUT_CHANCE) return Math.random() * DROPOUT_CEILING;
  return clamp({ value: last + signedRandom() * WALK_STEP, min: 0, max: SPEED_MAX });
}

function isChosen(chance: number): boolean {
  return Math.random() < chance;
}

function reflectInside({ row }: { row: DroneRow }): void {
  const outside = Math.abs(row.x) > WORLD_HALF_EXTENT || Math.abs(row.y) > WORLD_HALF_EXTENT;
  if (!outside) return;
  row.heading += TURN_AROUND_RAD;
  row.x = clamp({ value: row.x, min: -WORLD_HALF_EXTENT, max: WORLD_HALF_EXTENT });
  row.y = clamp({ value: row.y, min: -WORLD_HALF_EXTENT, max: WORLD_HALF_EXTENT });
}

function moveDrone({ row, speed }: { row: DroneRow; speed: number }): void {
  const factor = row.state === 'Hovering' ? HOVER_SPEED_FACTOR : 1;
  const metres = (speed / SPEED_MAX) * MAX_SPEED_MPS * STEP_SECONDS * factor;
  row.heading += signedRandom() * MAX_TURN_RAD;
  row.climb = clamp({ value: row.climb + signedRandom() * CLIMB_JITTER, min: -MAX_CLIMB, max: MAX_CLIMB });
  const nextZ = clamp({ value: row.z + row.climb * STEP_SECONDS, min: 0, max: ALTITUDE_MAX });
  if (nextZ === 0 || nextZ === ALTITUDE_MAX) row.climb = -row.climb;
  row.dx = Math.cos(row.heading) * metres;
  row.dy = Math.sin(row.heading) * metres;
  row.dz = nextZ - row.z;
  row.x += row.dx;
  row.y += row.dy;
  row.z = nextZ;
  reflectInside({ row });
}

function flyDrone(row: DroneRow): readonly DroneColumnId[] {
  const speed = nextSpeed(row.speeds[row.speeds.length - 1]);
  pushSample({ samples: row.speeds, value: speed });
  moveDrone({ row, speed });
  pushSample({ samples: row.altitudes, value: row.z });
  const touched: DroneColumnId[] = ['speed', 'altitude'];
  if (isChosen(AXIS_TOUCH_CHANCE)) touched.push('x');
  if (isChosen(AXIS_TOUCH_CHANCE)) touched.push('y');
  if (isChosen(AXIS_TOUCH_CHANCE)) touched.push('z');
  if (isChosen(ACTUATION_CHANCE)) {
    row.actuation = clamp({ value: row.actuation + signedRandom() * ACTUATION_STEP, min: 0, max: FULL });
    touched.push('actuation');
  }
  if (isChosen(BATTERY_CHANCE)) {
    row.battery = Math.max(0, row.battery - BATTERY_DRAIN);
    touched.push('battery');
  }
  return touched;
}

function chargeDrone(row: DroneRow): readonly DroneColumnId[] {
  if (!isChosen(BATTERY_CHANCE)) return NO_COLUMNS;
  row.battery = Math.min(FULL, row.battery + CHARGE_RATE);
  return ['battery'];
}

export function stepDrone(row: DroneRow): readonly DroneColumnId[] {
  if (MOVING_STATES.has(row.state)) return flyDrone(row);
  if (row.state === 'Charging') return chargeDrone(row);
  return NO_COLUMNS;
}

function surgeDrone(row: DroneRow): readonly DroneColumnId[] {
  if (!MOVING_STATES.has(row.state)) return NO_COLUMNS;
  pushSample({ samples: row.speeds, value: SURGE_FLOOR + Math.random() * (SPEED_MAX - SURGE_FLOOR) });
  return ['speed'];
}

function randomVisibleRowId({ store, frame }: { store: DroneStore | StationStore; frame: CanvasGridFrame }): number {
  const span = frame.lastVisibleRow - frame.firstVisibleRow + 1;
  return store.getRowIdAt(frame.firstVisibleRow + Math.floor(Math.random() * span));
}

function updateRandomDrone({ store, frame }: { store: DroneStore; frame: CanvasGridFrame }): void {
  for (let attempt = 0; attempt < UPDATE_ATTEMPTS; attempt++) {
    const rowId = randomVisibleRowId({ store, frame });
    const touched = stepDrone(store.getRow(rowId));
    if (touched.length > 0) {
      store.touch(rowId, touched);
      return;
    }
  }
}

function surgeVisibleDrones({ store, frame }: { store: DroneStore; frame: CanvasGridFrame }): void {
  Array.from({ length: frame.lastVisibleRow - frame.firstVisibleRow + 1 }, (_, offset) => {
    const rowId = store.getRowIdAt(frame.firstVisibleRow + offset);
    const touched = surgeDrone(store.getRow(rowId));
    if (touched.length > 0) store.touch(rowId, touched);
  });
}

function hasVisibleRows(frame: CanvasGridFrame): boolean {
  return frame.lastVisibleRow >= frame.firstVisibleRow;
}

function consumeBudget({ stream, now }: { stream: StreamState; now: number }): number {
  const elapsed = stream.lastNow === 0 ? 0 : Math.min(now - stream.lastNow, MAX_FRAME_GAP_MS);
  stream.lastNow = now;
  stream.budget += (stream.rate * elapsed) / MS_PER_SECOND;
  const count = Math.floor(stream.budget);
  stream.budget -= count;
  return count;
}

export function runDroneFrame({ store, stream, frame }: FrameInput<DroneStore>): void {
  const count = consumeBudget({ stream, now: frame.now });
  if (!hasVisibleRows(frame)) return;
  if (stream.spikeFrames > 0) {
    surgeVisibleDrones({ store, frame });
    stream.spikeFrames -= 1;
  }
  if (stream.paused) return;
  Array.from({ length: count }, () => updateRandomDrone({ store, frame }));
}

export function stepStation(row: StationRow): readonly StationColumnId[] {
  const touched: StationColumnId[] = [];
  const previousDraw = row.drawKw;
  if (isChosen(STATION_CHARGER_CHANCE)) {
    const direction = Math.random() < HALF ? -1 : 1;
    row.chargersUsed = clamp({ value: row.chargersUsed + direction, min: 0, max: row.chargersTotal });
    touched.push('chargers');
  }
  const ceiling = row.chargersTotal * KW_PER_CHARGER;
  row.drawKw = clamp({ value: row.drawKw + signedRandom() * STATION_DRAW_STEP, min: 0, max: ceiling });
  row.drawDelta = row.drawKw - previousDraw;
  touched.push('draw');
  if (isChosen(STATION_CARGO_CHANCE)) {
    row.cargo = CARGO_STATES[Math.floor(Math.random() * CARGO_STATES.length)];
    touched.push('cargo');
  }
  return touched;
}

function updateRandomStation({ store, frame }: { store: StationStore; frame: CanvasGridFrame }): void {
  const rowId = randomVisibleRowId({ store, frame });
  store.touch(rowId, stepStation(store.getRow(rowId)));
}

export function runStationFrame({ store, stream, frame }: FrameInput<StationStore>): void {
  if (stream.paused || !hasVisibleRows(frame)) return;
  if (frame.now - stream.stationLastTick < STATION_TICK_MS) return;
  stream.stationLastTick = frame.now;
  Array.from({ length: STATION_ROWS_PER_TICK }, () => updateRandomStation({ store, frame }));
}
