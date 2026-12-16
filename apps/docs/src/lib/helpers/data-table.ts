import { FIRST_PAGE, STATUS_FILTER_ALL, STATUS_META } from '@/lib/constants/pipeline-runs';
import type { PipelineRun, RunColumn, RunSort, RunSortKey, RunStatus, StatusFilter } from '@/lib/types/pipeline-runs';

export function filterRuns({
  runs,
  query,
  status,
}: {
  runs: ReadonlyArray<PipelineRun>;
  query: string;
  status: StatusFilter;
}): ReadonlyArray<PipelineRun> {
  const needle = query.trim().toLowerCase();
  return runs.filter((run) => {
    const matchesStatus = status === STATUS_FILTER_ALL || run.status === status;
    const matchesQuery =
      needle === '' || [run.id, run.pipeline, run.owner].some((field) => field.toLowerCase().includes(needle));
    return matchesStatus && matchesQuery;
  });
}

function sortValue({ run, key }: { run: PipelineRun; key: RunSortKey }): string | number {
  return key === 'status' ? STATUS_META[run.status].order : run[key];
}

function compareRuns({ left, right, sort }: { left: PipelineRun; right: PipelineRun; sort: NonNullable<RunSort> }): number {
  const leftValue = sortValue({ run: left, key: sort.key });
  const rightValue = sortValue({ run: right, key: sort.key });
  const order =
    typeof leftValue === 'number' && typeof rightValue === 'number'
      ? leftValue - rightValue
      : String(leftValue).localeCompare(String(rightValue));
  const directed = sort.direction === 'asc' ? order : -order;
  return directed !== 0 ? directed : left.id.localeCompare(right.id);
}

export function sortRuns({ runs, sort }: { runs: ReadonlyArray<PipelineRun>; sort: RunSort }): ReadonlyArray<PipelineRun> {
  if (sort === null) return runs;
  return [...runs].sort((left, right) => compareRuns({ left, right, sort }));
}

export function pageCount({ total, pageSize }: { total: number; pageSize: number }): number {
  return Math.max(FIRST_PAGE, Math.ceil(total / pageSize));
}

export function paginateRuns({
  runs,
  page,
  pageSize,
}: {
  runs: ReadonlyArray<PipelineRun>;
  page: number;
  pageSize: number;
}): ReadonlyArray<PipelineRun> {
  const start = (page - FIRST_PAGE) * pageSize;
  return runs.slice(start, start + pageSize);
}

export function nextSort({ current, key }: { current: RunSort; key: RunSortKey }): RunSort {
  if (current === null || current.key !== key) return { key, direction: 'asc' };
  return current.direction === 'asc' ? { key, direction: 'desc' } : null;
}

export function canRetry(status: RunStatus): boolean {
  return status !== 'running' && status !== 'queued';
}

export function canCancel(status: RunStatus): boolean {
  return status === 'running' || status === 'queued';
}

export function retryRuns({
  runs,
  ids,
}: {
  runs: ReadonlyArray<PipelineRun>;
  ids: ReadonlySet<string>;
}): ReadonlyArray<PipelineRun> {
  return runs.map((run) => (ids.has(run.id) && canRetry(run.status) ? { ...run, status: 'queued' } : run));
}

export function cancelRuns({
  runs,
  ids,
}: {
  runs: ReadonlyArray<PipelineRun>;
  ids: ReadonlySet<string>;
}): ReadonlyArray<PipelineRun> {
  return runs.map((run) => (ids.has(run.id) && canCancel(run.status) ? { ...run, status: 'cancelled' } : run));
}

export function togglePageSelection({
  selected,
  pageIds,
}: {
  selected: ReadonlySet<string>;
  pageIds: ReadonlyArray<string>;
}): ReadonlySet<string> {
  const next = new Set(selected);
  const allSelected = pageIds.every((id) => selected.has(id));
  pageIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
  return next;
}

export function toggleId({ selected, id }: { selected: ReadonlySet<string>; id: string }): ReadonlySet<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function toggleColumn({ hidden, key }: { hidden: ReadonlySet<RunSortKey>; key: RunSortKey }): ReadonlySet<RunSortKey> {
  const next = new Set(hidden);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

export function ariaSortFor({ column, sort }: { column: RunColumn; sort: RunSort }): 'none' | 'ascending' | 'descending' {
  if (sort === null || sort.key !== column.key) return 'none';
  return sort.direction === 'asc' ? 'ascending' : 'descending';
}
