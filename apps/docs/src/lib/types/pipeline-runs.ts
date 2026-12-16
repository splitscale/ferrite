export type RunStatus = 'succeeded' | 'running' | 'failed' | 'queued' | 'cancelled';

export type StatusFilter = RunStatus | 'all';

export type RunSortKey = 'id' | 'pipeline' | 'owner' | 'status' | 'rows' | 'durationSeconds' | 'startedAt';

export type SortDirection = 'asc' | 'desc';

export type RunSort = { key: RunSortKey; direction: SortDirection } | null;

export type PipelineRun = {
  id: string;
  pipeline: string;
  owner: string;
  status: RunStatus;
  rows: number;
  durationSeconds: number;
  startedAt: number;
};

export type RunColumn = {
  key: RunSortKey;
  label: string;
  numeric: boolean;
  hideable: boolean;
  mono: boolean;
};
