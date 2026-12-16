import {
  ACTIVE_RUN_COUNT,
  CANCELLED_THRESHOLD,
  EMPTY_VALUE,
  FAILED_THRESHOLD,
  LCG_INCREMENT,
  LCG_MODULUS,
  LCG_MULTIPLIER,
  MAX_DURATION_SECONDS,
  MAX_ROWS_PROCESSED,
  MIN_DURATION_SECONDS,
  MINUTE_MS,
  MONTH_LABELS,
  OWNERS,
  PIPELINES,
  RUN_COUNT,
  RUN_ID_BASE,
  RUN_ID_STEP,
  RUN_START_EPOCH,
  RUN_START_GAP_MINUTES,
  RUN_START_JITTER_MINUTES,
  SALT_DURATION,
  SALT_OWNER,
  SALT_PIPELINE,
  SALT_ROWS,
  SALT_START,
  SALT_STATUS,
  SALT_STRIDE,
  SECONDS_PER_HOUR,
  SECONDS_PER_MINUTE,
  SEED_STRIDE,
} from '@/lib/constants/pipeline-runs';
import type { PipelineRun, RunStatus } from '@/lib/types/pipeline-runs';

type RandomInput = { index: number; salt: number };

function pseudoRandom({ index, salt }: RandomInput): number {
  const seed = index * SEED_STRIDE + salt * SALT_STRIDE;
  const first = (seed * LCG_MULTIPLIER + LCG_INCREMENT) % LCG_MODULUS;
  return ((first * LCG_MULTIPLIER + LCG_INCREMENT) % LCG_MODULUS) / LCG_MODULUS;
}

function pick<T>({ items, input }: { items: ReadonlyArray<T>; input: RandomInput }): T {
  return items[Math.floor(pseudoRandom(input) * items.length)] as T;
}

function pickStatus({ index }: { index: number }): RunStatus {
  const roll = pseudoRandom({ index, salt: SALT_STATUS });
  if (index < ACTIVE_RUN_COUNT) {
    return roll < 0.5 ? 'running' : 'queued';
  }
  if (roll < FAILED_THRESHOLD) return 'failed';
  if (roll < CANCELLED_THRESHOLD) return 'cancelled';
  return 'succeeded';
}

function rowsFor({ index, status }: { index: number; status: RunStatus }): number {
  if (status === 'queued') return 0;
  const scale = 0.02 + pseudoRandom({ index, salt: SALT_ROWS }) ** 2;
  return Math.round((MAX_ROWS_PROCESSED * scale) / 10) * 10;
}

function durationFor({ index, status }: { index: number; status: RunStatus }): number {
  if (status === 'queued') return 0;
  const span = MAX_DURATION_SECONDS - MIN_DURATION_SECONDS;
  return MIN_DURATION_SECONDS + Math.floor(pseudoRandom({ index, salt: SALT_DURATION }) ** 2 * span);
}

function startedFor({ index }: { index: number }): number {
  const jitter = Math.floor(pseudoRandom({ index, salt: SALT_START }) * RUN_START_JITTER_MINUTES);
  return RUN_START_EPOCH - (index * RUN_START_GAP_MINUTES + jitter) * MINUTE_MS;
}

function buildRun(index: number): PipelineRun {
  const status = pickStatus({ index });
  return {
    id: `run_${(RUN_ID_BASE + index * RUN_ID_STEP).toString(16)}`,
    pipeline: pick({ items: PIPELINES, input: { index, salt: SALT_PIPELINE } }),
    owner: pick({ items: OWNERS, input: { index, salt: SALT_OWNER } }),
    status,
    rows: rowsFor({ index, status }),
    durationSeconds: durationFor({ index, status }),
    startedAt: startedFor({ index }),
  };
}

export function createPipelineRuns(): ReadonlyArray<PipelineRun> {
  return Array.from({ length: RUN_COUNT }, (_, index) => buildRun(index));
}

export function formatRows(rows: number): string {
  return rows === 0 ? EMPTY_VALUE : rows.toLocaleString('en-US');
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDuration(totalSeconds: number): string {
  if (totalSeconds === 0) return EMPTY_VALUE;
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  if (hours > 0) return `${hours}h ${padTwo(minutes)}m`;
  if (minutes > 0) return `${minutes}m ${padTwo(seconds)}s`;
  return `${seconds}s`;
}

export function formatStartedAt(timestamp: number): string {
  const date = new Date(timestamp);
  const month = MONTH_LABELS[date.getUTCMonth()];
  return `${month} ${date.getUTCDate()}, ${padTwo(date.getUTCHours())}:${padTwo(date.getUTCMinutes())}`;
}
