import {
  DEFAULT_FILTER_SCAN_LIMIT,
  GLOW_DURATION_MS,
  MIN_STORE_CAPACITY,
  STORE_GROWTH_FACTOR,
} from '@/registry/ferrite/lib/constants/canvas-grid';
import type { CanvasGridStore, CanvasGridStoreOptions } from '@/registry/ferrite/lib/types/canvas-grid';

interface TouchRecord {
  readonly rowId: number;
  readonly columnId: string;
  readonly at: number;
}

type RowPredicate<Row> = (row: Row, rowId: number) => boolean;

export function createCanvasGridStore<Row>(
  options: CanvasGridStoreOptions<Row>,
): CanvasGridStore<Row> {
  const { createRow } = options;
  const initialCount = Math.max(0, Math.floor(options.rowCount));
  const rows = new Map<number, Row>();
  const touches = new Map<number, Map<string, number>>();
  const touchQueue: TouchRecord[] = [];
  const selectionListeners = new Set<() => void>();
  const rowCountListeners = new Set<() => void>();

  let ids = new Int32Array(Math.max(MIN_STORE_CAPACITY, initialCount + (initialCount >> 2)));
  let length = initialCount;
  let nextId = initialCount;
  let version = 0;
  let updateCount = 0;
  let selection: ReadonlySet<number> = new Set<number>();
  let filterPredicate: RowPredicate<Row> | null = null;
  let filterScanLimit = DEFAULT_FILTER_SCAN_LIMIT;
  let filteredIds: number[] | null = null;
  let queueHead = 0;

  for (let index = 0; index < initialCount; index++) ids[index] = index;

  function ensureCapacity(required: number): void {
    if (required <= ids.length) return;

    const grown = new Int32Array(Math.max(ids.length * STORE_GROWTH_FACTOR, required));
    grown.set(ids.subarray(0, length));
    ids = grown;
  }

  function getRow(rowId: number): Row {
    const existing = rows.get(rowId);

    if (existing !== undefined) return existing;

    const created = createRow(rowId);
    rows.set(rowId, created);

    return created;
  }

  function notify(listeners: ReadonlySet<() => void>): void {
    listeners.forEach((listener) => listener());
  }

  function bumpVersion(): void {
    version += 1;
  }

  function applyFilter(): void {
    if (filterPredicate === null) {
      filteredIds = null;
      return;
    }

    const predicate = filterPredicate;
    const matches: number[] = [];
    const limit = Math.min(length, filterScanLimit);

    for (let index = 0; index < limit; index++) {
      const rowId = ids[index] ?? 0;
      if (predicate(getRow(rowId), rowId)) matches.push(rowId);
    }

    filteredIds = matches;
  }

  function getRowCount(): number {
    return filteredIds === null ? length : filteredIds.length;
  }

  function getRowIdAt(index: number): number {
    return filteredIds === null ? (ids[index] ?? -1) : (filteredIds[index] ?? -1);
  }

  function commitStructureChange(): void {
    bumpVersion();
    notify(rowCountListeners);
  }

  function replaceSelectionWithout(removed: ReadonlySet<number>): boolean {
    const kept = [...selection].filter((rowId) => !removed.has(rowId));

    if (kept.length === selection.size) return false;

    selection = new Set(kept);

    return true;
  }

  function dropRows(removed: ReadonlySet<number>): void {
    removed.forEach((rowId) => rows.delete(rowId));
    if (filteredIds !== null) filteredIds = filteredIds.filter((rowId) => !removed.has(rowId));

    const selectionChanged = replaceSelectionWithout(removed);

    commitStructureChange();
    if (selectionChanged) notify(selectionListeners);
  }

  function prependRow(): number {
    ensureCapacity(length + 1);
    ids.copyWithin(1, 0, length);

    const rowId = nextId++;
    ids[0] = rowId;
    length += 1;
    updateCount += 1;
    applyFilter();
    commitStructureChange();

    return rowId;
  }

  function appendRows(count: number): void {
    const added = Math.max(0, Math.floor(count));

    if (added === 0) return;

    ensureCapacity(length + added);

    for (let offset = 0; offset < added; offset++) ids[length + offset] = nextId++;

    length += added;
    updateCount += added;
    applyFilter();
    commitStructureChange();
  }

  function removeRows(rowIds: ReadonlySet<number>): void {
    if (rowIds.size === 0) return;

    let write = 0;

    for (let read = 0; read < length; read++) {
      const rowId = ids[read] ?? 0;
      if (!rowIds.has(rowId)) ids[write++] = rowId;
    }

    const removedCount = length - write;
    length = write;
    updateCount += removedCount;
    dropRows(rowIds);
  }

  function removeLastRows(count: number): void {
    const dropped = Math.min(length, Math.max(0, Math.floor(count)));

    if (dropped === 0) return;

    const removed = new Set<number>(ids.subarray(length - dropped, length));
    length -= dropped;
    updateCount += dropped;
    dropRows(removed);
  }

  function setFilter(predicate: RowPredicate<Row> | null, scanLimit = DEFAULT_FILTER_SCAN_LIMIT): void {
    filterPredicate = predicate;
    filterScanLimit = scanLimit;
    applyFilter();
    commitStructureChange();
  }

  function pruneTouches(now: number): void {
    while (queueHead < touchQueue.length) {
      const record = touchQueue[queueHead];

      if (record === undefined || now - record.at <= GLOW_DURATION_MS) break;

      const columns = touches.get(record.rowId);

      if (columns?.get(record.columnId) === record.at) columns.delete(record.columnId);
      if (columns?.size === 0) touches.delete(record.rowId);
      queueHead += 1;
    }

    if (queueHead > touchQueue.length / 2) {
      touchQueue.splice(0, queueHead);
      queueHead = 0;
    }
  }

  function touch(rowId: number, columnIds: readonly string[]): void {
    const now = performance.now();
    const columns = touches.get(rowId) ?? new Map<string, number>();

    touches.set(rowId, columns);
    columnIds.forEach((columnId) => {
      columns.set(columnId, now);
      touchQueue.push({ rowId, columnId, at: now });
    });
    pruneTouches(now);
    updateCount += 1;
    bumpVersion();
  }

  function getTouchedAt(rowId: number, columnId: string): number {
    return touches.get(rowId)?.get(columnId) ?? 0;
  }

  function setSelectedIds(rowIds: Iterable<number>): void {
    selection = new Set(rowIds);
    bumpVersion();
    notify(selectionListeners);
  }

  function subscribe(listeners: Set<() => void>, listener: () => void): () => void {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  return {
    getRowCount,
    getTotalRowCount: () => length,
    getRowIdAt,
    getRow,
    getHydratedRowCount: () => rows.size,
    touch,
    getTouchedAt,
    getUpdateCount: () => updateCount,
    getVersion: () => version,
    prependRow,
    appendRows,
    removeRows,
    removeLastRows,
    setFilter,
    getSelectedIds: () => selection,
    setSelectedIds,
    subscribeSelection: (listener) => subscribe(selectionListeners, listener),
    subscribeRowCount: (listener) => subscribe(rowCountListeners, listener),
  };
}
