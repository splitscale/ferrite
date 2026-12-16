import { describe, expect, it } from 'vitest';
import { createCanvasGridStore } from '@/lib/canvas-grid-store';
import { buildTsv } from '@/lib/helpers/canvas-grid-copy';

type Row = { name: string; note: string };

const noop = () => undefined;
const store = createCanvasGridStore<Row>({
  rowCount: 3,
  createRow: (rowId) => ({ name: `n${rowId}`, note: `a\tb${rowId}` }),
});
const columns = [
  { id: 'name', header: 'Name', width: 100, paint: noop, getText: (row: Row) => row.name },
  { id: 'note', header: 'Note', width: 100, paint: noop, getText: (row: Row) => row.note },
  { id: 'none', header: 'None', width: 100, paint: noop },
];

describe('canvas grid tsv copy', () => {
  it('joins cells with tabs and rows with newlines', () => {
    const tsv = buildTsv({ store, columns, bounds: { firstRow: 0, lastRow: 1, firstColumn: 0, lastColumn: 0 } });

    expect(tsv).toBe('n0\nn1');
  });

  it('flattens tabs inside cell text', () => {
    const tsv = buildTsv({ store, columns, bounds: { firstRow: 2, lastRow: 2, firstColumn: 0, lastColumn: 1 } });

    expect(tsv).toBe('n2\ta b2');
  });

  it('uses an empty string for columns without getText', () => {
    const tsv = buildTsv({ store, columns, bounds: { firstRow: 0, lastRow: 0, firstColumn: 1, lastColumn: 2 } });

    expect(tsv).toBe('a b0\t');
  });
});
