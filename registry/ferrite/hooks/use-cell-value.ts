"use client";

import { useCallback, useSyncExternalStore } from 'react';
import type { CellStore } from '@/registry/ferrite/lib/cell-store';
import type { Listener } from '@/registry/ferrite/lib/types/cell-store';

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
