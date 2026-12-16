import {
  CELL_TEXT_WHITESPACE,
  COPY_COLUMN_SEPARATOR,
  COPY_ROW_SEPARATOR,
} from '@/registry/ferrite/lib/constants/canvas-grid';
import type { TsvOptions } from '@/registry/ferrite/lib/types/canvas-grid-engine';

export function buildTsv<Row>({ store, columns, bounds }: TsvOptions<Row>): string {
  const selectedColumns = columns.slice(bounds.firstColumn, bounds.lastColumn + 1);
  const lines: string[] = [];

  for (let rowIndex = bounds.firstRow; rowIndex <= bounds.lastRow; rowIndex++) {
    const row = store.getRow(store.getRowIdAt(rowIndex));
    const cells = selectedColumns.map((column) =>
      (column.getText?.(row) ?? '').replace(CELL_TEXT_WHITESPACE, ' '),
    );
    lines.push(cells.join(COPY_COLUMN_SEPARATOR));
  }

  return lines.join(COPY_ROW_SEPARATOR);
}
