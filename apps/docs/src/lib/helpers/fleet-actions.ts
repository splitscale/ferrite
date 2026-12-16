import { COPY_ID_CAP } from '@/lib/constants/fleet';
import type { DroneColumnId, DroneRow, DroneState, DroneStore } from '@/lib/types/fleet';

interface ActionInput {
  readonly store: DroneStore;
  readonly rowIds: Iterable<number>;
}

interface CopyIdsResult {
  readonly text: string;
  readonly copied: number;
  readonly total: number;
}

function mutateRows({
  store,
  rowIds,
  columns,
  apply,
}: ActionInput & { columns: readonly DroneColumnId[]; apply: (row: DroneRow) => void }): number {
  return Array.from(rowIds).reduce((count, rowId) => {
    apply(store.getRow(rowId));
    store.touch(rowId, columns);
    return count + 1;
  }, 0);
}

function setState(state: DroneState): (row: DroneRow) => void {
  return (row) => {
    row.state = state;
  };
}

export function returnToBase({ store, rowIds }: ActionInput): number {
  return mutateRows({ store, rowIds, columns: ['state'], apply: setState('RTB') });
}

export function groundDrones({ store, rowIds }: ActionInput): number {
  return mutateRows({
    store,
    rowIds,
    columns: ['state', 'speed', 'actuation'],
    apply: (row) => {
      setState('Grounded')(row);
      row.speeds.fill(0);
      row.actuation = 0;
    },
  });
}

export function releasePayload({ store, rowIds }: ActionInput): number {
  return mutateRows({
    store,
    rowIds,
    columns: ['payload'],
    apply: (row) => {
      row.payloadDelta = -row.payload;
      row.payload = 0;
    },
  });
}

export function deleteDrones({ store, rowIds }: ActionInput): number {
  const ids = new Set(rowIds);
  store.removeRows(ids);
  store.setSelectedIds([]);
  return ids.size;
}

export function copyIdsText({ store, rowIds }: ActionInput): CopyIdsResult {
  const all = Array.from(rowIds);
  const capped = all.slice(0, COPY_ID_CAP);
  return { text: capped.map((rowId) => store.getRow(rowId).name).join('\n'), copied: capped.length, total: all.length };
}

export function resolveTargetIds({ store, rowId }: { store: DroneStore; rowId: number }): readonly number[] {
  const selected = store.getSelectedIds();
  return selected.has(rowId) ? Array.from(selected) : [rowId];
}
