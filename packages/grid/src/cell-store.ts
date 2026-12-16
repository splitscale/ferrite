import { useCallback, useSyncExternalStore } from 'react';

type Listener = () => void;
type PageEntry = { index: number; id: string };

export function createCellStore<T extends Record<string, unknown>>() {
  const rowsById = new Map<string, T>();
  const rowIdsByIndex = new Map<number, string>();
  const pageEntries = new Map<number, PageEntry[]>();
  const cellListeners = new Map<string, Set<Listener>>();
  const indexListeners = new Map<number, Set<Listener>>();
  const generationListeners = new Set<Listener>();
  let generation = 0;

  const cellKey = (rowId: string, colId: string) => `${rowId}:${colId}`;

  const notify = (listeners: Set<Listener> | undefined) => {
    listeners?.forEach((listener) => listener());
  };

  const addListener = <K,>(registry: Map<K, Set<Listener>>, key: K, listener: Listener) => {
    let set = registry.get(key);
    if (!set) registry.set(key, (set = new Set()));
    const owned = set;
    owned.add(listener);
    return () => {
      owned.delete(listener);
      if (owned.size === 0 && registry.get(key) === owned) registry.delete(key);
    };
  };

  return {
    getGeneration(): number {
      return generation;
    },

    subscribeGeneration(listener: Listener) {
      generationListeners.add(listener);
      return () => {
        generationListeners.delete(listener);
      };
    },

    getRowIdAt(index: number): string | undefined {
      return rowIdsByIndex.get(index);
    },

    isRowLoaded(index: number): boolean {
      const id = rowIdsByIndex.get(index);
      return id !== undefined && rowsById.has(id);
    },

    getCell<K extends keyof T>(rowId: string | undefined, colId: K): T[K] | undefined {
      if (!rowId) return undefined;
      return rowsById.get(rowId)?.[colId];
    },

    setCell<K extends keyof T>(rowId: string, colId: K, value: T[K]) {
      const row = rowsById.get(rowId);
      if (!row || Object.is(row[colId], value)) return;
      row[colId] = value;
      notify(cellListeners.get(cellKey(rowId, String(colId))));
    },

    hydratePage(pageIndex: number, pageSize: number, rows: Array<{ id: string } & T>) {
      const offset = pageIndex * pageSize;
      const entries: PageEntry[] = [];

      rows.forEach(({ id, ...fields }, position) => {
        const index = offset + position;
        rowIdsByIndex.set(index, id);
        rowsById.set(id, fields as unknown as T);
        entries.push({ index, id });
      });

      pageEntries.set(pageIndex, entries);

      for (const { index, id } of entries) {
        notify(indexListeners.get(index));
        for (const colId of Object.keys(rowsById.get(id) ?? {})) {
          notify(cellListeners.get(cellKey(id, colId)));
        }
      }
    },

    evictDistantPages(
      currentPage: number,
      keepRadiusPages: number,
      protectedIds: ReadonlySet<string> = new Set()
    ) {
      const droppedIndices: number[] = [];

      for (const [page, entries] of [...pageEntries.entries()]) {
        if (Math.abs(page - currentPage) <= keepRadiusPages) continue;

        const retained: PageEntry[] = [];
        for (const entry of entries) {
          if (protectedIds.has(entry.id)) {
            retained.push(entry);
            continue;
          }
          rowsById.delete(entry.id);
          if (rowIdsByIndex.get(entry.index) === entry.id) {
            rowIdsByIndex.delete(entry.index);
            droppedIndices.push(entry.index);
          }
        }

        if (retained.length > 0) pageEntries.set(page, retained);
        else pageEntries.delete(page);
      }

      for (const index of droppedIndices) notify(indexListeners.get(index));
    },

    clearAll() {
      generation += 1;
      rowsById.clear();
      rowIdsByIndex.clear();
      pageEntries.clear();

      const everyListener = new Set<Listener>();
      for (const set of cellListeners.values()) set.forEach((l) => everyListener.add(l));
      for (const set of indexListeners.values()) set.forEach((l) => everyListener.add(l));
      generationListeners.forEach((l) => everyListener.add(l));
      everyListener.forEach((listener) => listener());
    },

    subscribe(rowId: string | undefined, colId: string, listener: Listener) {
      if (!rowId) return () => {};
      return addListener(cellListeners, cellKey(rowId, colId), listener);
    },

    subscribeRowIndex(index: number, listener: Listener) {
      return addListener(indexListeners, index, listener);
    },
  };
}

export type CellStore<T extends Record<string, unknown>> = ReturnType<typeof createCellStore<T>>;

export function useCellValue<T extends Record<string, unknown>, K extends keyof T>(
  store: CellStore<T>,
  rowId: string | undefined,
  colId: K
): T[K] | undefined {
  const subscribe = useCallback(
    (listener: Listener) => store.subscribe(rowId, String(colId), listener),
    [store, rowId, colId]
  );
  const getSnapshot = useCallback(() => store.getCell(rowId, colId), [store, rowId, colId]);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function useRowIdAt<T extends Record<string, unknown>>(
  store: CellStore<T>,
  index: number
): string | undefined {
  const subscribe = useCallback(
    (listener: Listener) => store.subscribeRowIndex(index, listener),
    [store, index]
  );
  const getSnapshot = useCallback(() => store.getRowIdAt(index), [store, index]);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
