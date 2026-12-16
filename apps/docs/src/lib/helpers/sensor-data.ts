export type SensorActivity = 'Active' | 'Inactive';
export type SensorActuator = 'Activated' | 'Not Activated';

export type SensorRow = {
  machineId: string;
  history: number[];
  outputKw: number;
  activity: SensorActivity;
  actuator: SensorActuator;
};

export const SENSOR_TOTAL_ROWS = 100_000;
export const SENSOR_HISTORY_LENGTH = 18;
export const SENSOR_ID_DIGITS = 5;
const INACTIVE_EVERY = 7;
const IDLE_ACTUATOR_EVERY = 5;
const BASE_OUTPUT_KW = 40;
const OUTPUT_CYCLE = 85;
const HISTORY_BASE = 20;
const HISTORY_CYCLE = 75;
const HISTORY_PHASE = 3;

export interface SensorPageRequest {
  pageIndex: number;
  pageSize: number;
  descending: boolean;
}

export function sensorId(rank: number): string {
  return `SNS-${String(rank).padStart(SENSOR_ID_DIGITS, '0')}`;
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
