import type {
  GridLayout,
  GridLayoutColumn,
  HitResult,
  HitTestOptions,
} from '@/registry/ferrite/lib/types/canvas-grid-engine';

function containsX({ column, x }: { column: GridLayoutColumn; x: number }): boolean {
  return x >= column.x && x < column.x + column.width;
}

export function findColumnAt({
  layout,
  x,
  scrollLeft,
}: {
  layout: GridLayout;
  x: number;
  scrollLeft: number;
}): GridLayoutColumn | null {
  const isInFrozenArea = x < layout.frozenWidth;
  const contentX = isInFrozenArea ? x : x + scrollLeft;
  const found = layout.columns.find(
    (column) => column.frozen === isInFrozenArea && containsX({ column, x: contentX }),
  );

  return found ?? null;
}

export function hitTestGrid({
  x,
  y,
  layout,
  scrollLeft,
  virtualTop,
  headerHeight,
  rowHeight,
  rowCount,
}: HitTestOptions): HitResult {
  const column = findColumnAt({ layout, x, scrollLeft });

  if (column === null || y < 0) return { zone: 'none', rowIndex: -1, column: null };
  if (y < headerHeight) return { zone: 'header', rowIndex: -1, column };

  const rowIndex = Math.floor((y - headerHeight + virtualTop) / rowHeight);

  if (rowIndex < 0 || rowIndex >= rowCount) return { zone: 'none', rowIndex: -1, column };

  return { zone: 'cell', rowIndex, column };
}
