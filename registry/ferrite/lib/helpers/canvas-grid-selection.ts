import type { CanvasGridStore } from '@/registry/ferrite/lib/types/canvas-grid';
import type { CheckboxState } from '@/registry/ferrite/lib/types/canvas-grid-engine';

export function collectRowIds<Row>({
  store,
  from,
  to,
}: {
  store: CanvasGridStore<Row>;
  from: number;
  to: number;
}): Set<number> {
  const collected = new Set<number>();
  const start = Math.max(0, Math.min(from, to));
  const end = Math.min(store.getRowCount() - 1, Math.max(from, to));

  for (let index = start; index <= end; index++) collected.add(store.getRowIdAt(index));

  return collected;
}

export function selectAllRows<Row>(store: CanvasGridStore<Row>): void {
  store.setSelectedIds(collectRowIds({ store, from: 0, to: store.getRowCount() - 1 }));
}

export function toggleRowId<Row>({
  store,
  rowId,
}: {
  store: CanvasGridStore<Row>;
  rowId: number;
}): void {
  const next = new Set(store.getSelectedIds());

  if (next.has(rowId)) next.delete(rowId);
  else next.add(rowId);

  store.setSelectedIds(next);
}

export function addRowIds<Row>({
  store,
  rowIds,
}: {
  store: CanvasGridStore<Row>;
  rowIds: ReadonlySet<number>;
}): void {
  store.setSelectedIds([...store.getSelectedIds(), ...rowIds]);
}

export function getCheckboxState<Row>(store: CanvasGridStore<Row>): CheckboxState {
  const selectedCount = store.getSelectedIds().size;

  if (selectedCount === 0) return 'unchecked';

  return selectedCount >= store.getRowCount() ? 'checked' : 'indeterminate';
}
