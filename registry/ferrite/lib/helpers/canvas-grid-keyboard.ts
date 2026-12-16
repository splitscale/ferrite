import type { CellPosition, MoveOptions } from '@/registry/ferrite/lib/types/canvas-grid-engine';

const MOVE_KEYS: ReadonlySet<string> = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

export function isMoveKey(key: string): boolean {
  return MOVE_KEYS.has(key);
}

function clamp({ value, max }: { value: number; max: number }): number {
  return Math.min(max, Math.max(0, value));
}

export function computeNextPosition({
  key,
  isModified,
  position,
  rowCount,
  columnCount,
  pageRows,
}: MoveOptions): CellPosition {
  const lastRow = rowCount - 1;
  const lastColumn = columnCount - 1;
  const current = position ?? { rowIndex: 0, dataIndex: 0 };
  const move = (rowIndex: number, dataIndex: number): CellPosition => ({
    rowIndex: clamp({ value: rowIndex, max: lastRow }),
    dataIndex: clamp({ value: dataIndex, max: lastColumn }),
  });

  if (position === null) return move(0, 0);

  switch (key) {
    case 'ArrowUp':
      return move(current.rowIndex - 1, current.dataIndex);
    case 'ArrowDown':
      return move(current.rowIndex + 1, current.dataIndex);
    case 'ArrowLeft':
      return move(current.rowIndex, current.dataIndex - 1);
    case 'ArrowRight':
      return move(current.rowIndex, current.dataIndex + 1);
    case 'PageUp':
      return move(current.rowIndex - pageRows, current.dataIndex);
    case 'PageDown':
      return move(current.rowIndex + pageRows, current.dataIndex);
    case 'Home':
      return isModified ? move(0, 0) : move(current.rowIndex, 0);
    case 'End':
      return isModified ? move(lastRow, lastColumn) : move(current.rowIndex, lastColumn);
    default:
      return current;
  }
}
