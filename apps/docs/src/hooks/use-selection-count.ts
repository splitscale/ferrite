import { useCallback, useSyncExternalStore } from 'react';
import type { CanvasGridStore } from '@splitscale/ferrite-grid';

export function useSelectionCount<Row>(store: CanvasGridStore<Row>): number {
  const getSnapshot = useCallback(() => store.getSelectedIds().size, [store]);
  return useSyncExternalStore(store.subscribeSelection, getSnapshot, getSnapshot);
}
