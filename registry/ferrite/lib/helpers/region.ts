import type { CellPosition, SelectionRegion } from '@/registry/ferrite/lib/types/region';

export function normalizeRegion(first: CellPosition, second: CellPosition): SelectionRegion {
  return {
    rows: [Math.min(first.row, second.row), Math.max(first.row, second.row)],
    cols: [Math.min(first.col, second.col), Math.max(first.col, second.col)],
  };
}

export function regionContains(region: SelectionRegion, { row, col }: CellPosition) {
  return (
    row >= region.rows[0] && row <= region.rows[1] && col >= region.cols[0] && col <= region.cols[1]
  );
}
