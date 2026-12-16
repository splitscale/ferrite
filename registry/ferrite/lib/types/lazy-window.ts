import type { CellStore } from '@/registry/ferrite/lib/cell-store';

export type FetchPage<T extends Record<string, unknown>> = (
  pageIndex: number,
  pageSize: number,
  signal: AbortSignal
) => Promise<Array<{ id: string } & T>>;

export interface UseLazyWindowOptions<T extends Record<string, unknown>> {
  store: CellStore<T>;
  start: number;
  visibleCount: number;
  totalCount: number;
  pageSize?: number;
  keepRadiusPages?: number;
  protectedIds: ReadonlySet<string>;
  fetchPage: FetchPage<T>;
}

export interface InFlightPage {
  controller: AbortController;
  generation: number;
}
