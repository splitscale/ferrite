import { Ban, CircleCheck, CircleX, Clock, LoaderCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { RunColumn, RunSortKey, RunStatus } from '@/lib/types/pipeline-runs';

export const RUN_COUNT = 60;
export const RUN_ID_BASE = 0x7a3f00;
export const RUN_ID_STEP = 397;
export const RUN_START_EPOCH = Date.UTC(2026, 11, 15, 14, 30);
export const RUN_START_GAP_MINUTES = 29;
export const RUN_START_JITTER_MINUTES = 21;
export const MINUTE_MS = 60_000;
export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const ACTIVE_RUN_COUNT = 4;
export const MAX_ROWS_PROCESSED = 2_400_000;
export const MAX_DURATION_SECONDS = 5400;
export const MIN_DURATION_SECONDS = 9;

export const LCG_MULTIPLIER = 1664525;
export const LCG_INCREMENT = 1013904223;
export const LCG_MODULUS = 4294967296;
export const SEED_STRIDE = 7919;
export const SALT_STRIDE = 104729;

export const SALT_PIPELINE = 1;
export const SALT_OWNER = 2;
export const SALT_STATUS = 3;
export const SALT_ROWS = 4;
export const SALT_DURATION = 5;
export const SALT_START = 6;

export const FAILED_THRESHOLD = 0.2;
export const CANCELLED_THRESHOLD = 0.32;

export const PIPELINES = [
  'ingest-orders',
  'enrich-users',
  'export-reports',
  'sync-inventory',
  'dedupe-contacts',
  'billing-rollup',
  'clickstream-load',
  'fraud-scoring',
] as const;

export const OWNERS = [
  'Maya Chen',
  'Tomas Ruiz',
  'Aiko Tanaka',
  'Priya Nair',
  'Jonas Weber',
  'Lena Fischer',
  'Omar Haddad',
] as const;

export const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export const RUN_STATUSES = ['succeeded', 'running', 'failed', 'queued', 'cancelled'] as const;

export const STATUS_META: Readonly<
  Record<RunStatus, { label: string; intent: 'success' | 'primary' | 'danger' | 'none' | 'warning'; icon: LucideIcon; order: number }>
> = {
  succeeded: { label: 'Succeeded', intent: 'success', icon: CircleCheck, order: 0 },
  running: { label: 'Running', intent: 'primary', icon: LoaderCircle, order: 1 },
  failed: { label: 'Failed', intent: 'danger', icon: CircleX, order: 2 },
  queued: { label: 'Queued', intent: 'none', icon: Clock, order: 3 },
  cancelled: { label: 'Cancelled', intent: 'warning', icon: Ban, order: 4 },
};

export const RUN_COLUMNS: ReadonlyArray<RunColumn> = [
  { key: 'id', label: 'Run ID', numeric: false, hideable: false, mono: true },
  { key: 'pipeline', label: 'Pipeline', numeric: false, hideable: true, mono: false },
  { key: 'owner', label: 'Owner', numeric: false, hideable: true, mono: false },
  { key: 'status', label: 'Status', numeric: false, hideable: true, mono: false },
  { key: 'rows', label: 'Rows', numeric: true, hideable: true, mono: false },
  { key: 'durationSeconds', label: 'Duration', numeric: true, hideable: true, mono: false },
  { key: 'startedAt', label: 'Started (UTC)', numeric: false, hideable: true, mono: false },
];

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;
export const STATUS_FILTER_ALL = 'all';
export const FIRST_PAGE = 1;
export const EMPTY_VALUE = '—';
export const ROW_HEIGHT_REM = 2;
export const ROW_BORDER_PX = 1;
export const FIXED_COLUMN_COUNT = 2;
export const DEFAULT_HIDDEN_COLUMNS: ReadonlySet<RunSortKey> = new Set<RunSortKey>(['owner', 'startedAt']);
