export type SensorActivity = 'Active' | 'Inactive';
export type SensorActuator = 'Activated' | 'Not Activated';

export type SensorRow = {
  machineId: string;
  history: number[];
  outputKw: number;
  activity: SensorActivity;
  actuator: SensorActuator;
};

export type SortDirectionState = ReadonlyArray<{ id: string; desc: boolean }>;

export const SENSOR_TOTAL_ROWS = 100_000;
export const SENSOR_HISTORY_LENGTH = 18;
export const SENSOR_ID_DIGITS = 5;
export const SENSOR_LIVE_ROW_RANGE = 150;
export const SENSOR_LIVE_ROWS_PER_TICK = 10;
export const SENSOR_LIVE_INTERVAL_MS = 50;
export const SENSOR_FETCH_DELAY_MS = 25;
export const SPARKLINE_WIDTH = 108;
export const SPARKLINE_HEIGHT = 18;
export const SPARKLINE_BAR_WIDTH = 4;
export const SPARKLINE_BAR_STEP = 6;
export const SPARKLINE_MIN_BAR_HEIGHT = 2;
export const SPARKLINE_MAX_VALUE = 100;
export const OUTPUT_MIN_KW = 25;
export const OUTPUT_SPREAD_KW = 95;
const INACTIVE_EVERY = 7;
const IDLE_ACTUATOR_EVERY = 5;
const BASE_OUTPUT_KW = 40;
const OUTPUT_CYCLE = 85;
const HISTORY_BASE = 20;
const HISTORY_CYCLE = 75;
const HISTORY_PHASE = 3;

export interface SparklineBar {
  x: number;
  y: number;
  height: number;
}

export interface SensorPageRequest {
  pageIndex: number;
  pageSize: number;
  descending: boolean;
}

export function sensorId(rank: number): string {
  return `SNS-${String(rank).padStart(SENSOR_ID_DIGITS, '0')}`;
}

export function isDescending(sorting: SortDirectionState): boolean {
  return sorting[0]?.desc ?? false;
}

function rankAt({ index, descending }: { index: number; descending: boolean }): number {
  return descending ? SENSOR_TOTAL_ROWS - index : index + 1;
}

function sensorHistory(rank: number): number[] {
  return Array.from(
    { length: SENSOR_HISTORY_LENGTH },
    (_, step) => HISTORY_BASE + ((rank * (step + HISTORY_PHASE)) % HISTORY_CYCLE),
  );
}

function sensorRow(rank: number): { id: string } & SensorRow {
  return {
    id: sensorId(rank),
    machineId: sensorId(rank),
    history: sensorHistory(rank),
    outputKw: BASE_OUTPUT_KW + (rank % OUTPUT_CYCLE),
    activity: rank % INACTIVE_EVERY === 0 ? 'Inactive' : 'Active',
    actuator: rank % IDLE_ACTUATOR_EVERY === 0 ? 'Not Activated' : 'Activated',
  };
}

export function generateSensorRows({ pageIndex, pageSize, descending }: SensorPageRequest) {
  const offset = pageIndex * pageSize;
  const length = Math.max(0, Math.min(pageSize, SENSOR_TOTAL_ROWS - offset));
  return Array.from({ length }, (_, i) => sensorRow(rankAt({ index: offset + i, descending })));
}

export function sparklineBars(history: ReadonlyArray<number>): SparklineBar[] {
  return history.map((value, i) => {
    const height = Math.max(
      SPARKLINE_MIN_BAR_HEIGHT,
      Math.round((value / SPARKLINE_MAX_VALUE) * SPARKLINE_HEIGHT),
    );
    return { x: i * SPARKLINE_BAR_STEP, y: SPARKLINE_HEIGHT - height, height };
  });
}

export function nextHistory(history: ReadonlyArray<number>, reading: number): number[] {
  return [...history.slice(1), Math.min(SPARKLINE_MAX_VALUE, reading)];
}

export function randomOutputKw(): number {
  return Math.round(OUTPUT_MIN_KW + Math.random() * OUTPUT_SPREAD_KW);
}

export function randomLiveRowId(): string {
  return sensorId(1 + Math.floor(Math.random() * SENSOR_LIVE_ROW_RANGE));
}

export function toggleActuator(actuator: SensorActuator): SensorActuator {
  return actuator === 'Activated' ? 'Not Activated' : 'Activated';
}

export const EXAMPLE_TOTAL_ROWS = 200;
export const EXAMPLE_PAGE_SIZE = 100;
const SINGLE_CELL = 1;

export async function fetchSensorPage(pageIndex: number, pageSize: number) {
  return generateSensorRows({ pageIndex, pageSize, descending: false });
}

export function describeRegions(regions: ReadonlyArray<{ rows: [number, number]; cols: [number, number] }>): string {
  if (regions.length === 0) return 'No cells selected. Drag across cells, then press Ctrl or Cmd+C.';
  const cells = regions.reduce(
    (sum, { rows, cols }) => sum + (Math.abs(rows[1] - rows[0]) + SINGLE_CELL) * (Math.abs(cols[1] - cols[0]) + SINGLE_CELL),
    0,
  );
  return `${cells} cells selected. Press Ctrl or Cmd+C to copy them as tab-separated text.`;
}

export function parseOutputKw(text: string): number | undefined {
  const value = Number(text);
  return text.trim() !== '' && Number.isFinite(value) ? value : undefined;
}
