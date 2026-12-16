"use client";

import { useCallback, useSyncExternalStore } from 'react';
import type { CellStore } from '@/registry/ferrite/lib/cell-store';
import type { Listener } from '@/registry/ferrite/lib/types/cell-store';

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
