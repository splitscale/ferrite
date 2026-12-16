import type { CellSnapshot } from '@/registry/ferrite/lib/types/cell-flash';

export function isFlashTransition(before: CellSnapshot, after: CellSnapshot): boolean {
  const isSameRow = before.rowId !== undefined && before.rowId === after.rowId;
  const isLoaded = before.value !== undefined && after.value !== undefined;

  return isSameRow && isLoaded && !Object.is(before.value, after.value);
}
