import type { CellStore } from '@/registry/ferrite/lib/cell-store';
import type { HeaderCheckboxState } from '@/registry/ferrite/lib/types/selection';

export function loadedRowIdsInRange<T extends Record<string, unknown>>(
  store: CellStore<T>,
  [first, last]: readonly [number, number]
): string[] {
  const start = Math.min(first, last);
  const end = Math.max(first, last);

  return Array.from({ length: end - start + 1 }, (_, offset) => store.getRowIdAt(start + offset))
    .filter((rowId): rowId is string => rowId !== undefined && store.isRowIdLoaded(rowId));
}

export function headerCheckboxState<T extends Record<string, unknown>>(
  store: CellStore<T>,
  selectedIds: ReadonlySet<string>
): HeaderCheckboxState {
  const loadedCount = store.getLoadedRowCount();
  const selectedLoadedCount = Array.from(selectedIds).filter((rowId) =>
    store.isRowIdLoaded(rowId)
  ).length;

  return {
    isChecked: loadedCount > 0 && selectedLoadedCount === loadedCount,
    isIndeterminate: selectedLoadedCount > 0 && selectedLoadedCount < loadedCount,
  };
}
