import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CellStore } from '@/cell-store';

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

interface InFlightPage {
  controller: AbortController;
  generation: number;
}

const isAbortError = (error: unknown) =>
  typeof error === 'object' && error !== null && (error as { name?: string }).name === 'AbortError';

export function useLazyWindow<T extends Record<string, unknown>>({
  store,
  start,
  visibleCount,
  totalCount,
  pageSize = 50,
  keepRadiusPages = 5,
  protectedIds,
  fetchPage,
}: UseLazyWindowOptions<T>) {
  const inFlight = useRef(new Map<number, InFlightPage>());
  const protectedIdsRef = useRef(protectedIds);
  const fetchPageRef = useRef(fetchPage);
  protectedIdsRef.current = protectedIds;
  fetchPageRef.current = fetchPage;

  const [error, setError] = useState<unknown>(null);
  const [retryToken, setRetryToken] = useState(0);

  const generation = useSyncExternalStore(
    store.subscribeGeneration,
    store.getGeneration,
    store.getGeneration
  );

  const retry = useCallback(() => {
    setError(null);
    setRetryToken((token) => token + 1);
  }, []);

  useEffect(() => {
    const pages = inFlight.current;
    return () => {
      pages.forEach(({ controller }) => controller.abort());
      pages.clear();
    };
  }, [store]);

  useEffect(() => {
    const pages = inFlight.current;
    for (const [page, entry] of [...pages.entries()]) {
      if (entry.generation !== generation) {
        pages.delete(page);
        entry.controller.abort();
      }
    }

    if (totalCount === 0) return;

    const preload = Math.ceil(visibleCount / 2);
    const rangeStart = Math.max(0, start - preload);
    const rangeEnd = Math.min(totalCount - 1, start + visibleCount + preload);
    const firstPage = Math.floor(rangeStart / pageSize);
    const lastPage = Math.floor(rangeEnd / pageSize);
    const currentPage = Math.floor(start / pageSize);

    for (const [page, entry] of [...pages.entries()]) {
      if (page < firstPage || page > lastPage) {
        pages.delete(page);
        entry.controller.abort();
      }
    }

    for (let page = firstPage; page <= lastPage; page++) {
      if (pages.has(page)) continue;

      const pageStart = page * pageSize;
      const pageEnd = Math.min(totalCount - 1, pageStart + pageSize - 1);
      let missing = false;
      for (let i = pageStart; i <= pageEnd; i++) {
        if (!store.isRowLoaded(i)) {
          missing = true;
          break;
        }
      }
      if (!missing) continue;

      const controller = new AbortController();
      const requestGeneration = store.getGeneration();
      const entry: InFlightPage = { controller, generation: requestGeneration };
      pages.set(page, entry);

      fetchPageRef
        .current(page, pageSize, controller.signal)
        .then((rows) => {
          if (controller.signal.aborted || store.getGeneration() !== requestGeneration) return;
          store.hydratePage(page, pageSize, rows);
          store.evictDistantPages(currentPage, keepRadiusPages, protectedIdsRef.current);
        })
        .catch((failure: unknown) => {
          if (controller.signal.aborted || isAbortError(failure)) return;
          if (store.getGeneration() !== requestGeneration) return;
          setError(failure);
        })
        .finally(() => {
          if (pages.get(page) === entry) pages.delete(page);
        });
    }
  }, [store, start, visibleCount, totalCount, pageSize, keepRadiusPages, generation, retryToken]);

  return { error, retry };
}
