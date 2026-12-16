import { describe, expect, it } from 'vitest';
import { buildLayout } from '@/lib/helpers/canvas-grid-geometry';
import { hitTestGrid } from '@/lib/helpers/canvas-grid-hit-test';

const ROW_HEIGHT = 28;
const noop = () => undefined;
const layout = buildLayout({
  columns: [
    { id: 'a', header: 'A', width: 100, paint: noop },
    { id: 'b', header: 'B', width: 100, paint: noop },
    { id: 'c', header: 'C', width: 100, paint: noop },
  ],
  numFrozenColumns: 1,
  enableRowSelection: false,
});

const base = { layout, headerHeight: ROW_HEIGHT, rowHeight: ROW_HEIGHT, rowCount: 100, virtualTop: 0, scrollLeft: 0 };

describe('canvas grid hit testing', () => {
  it('detects the header zone', () => {
    expect(hitTestGrid({ ...base, x: 10, y: 5 }).zone).toBe('header');
  });

  it('maps y to a row index including vertical scroll', () => {
    const hit = hitTestGrid({ ...base, virtualTop: 56, x: 10, y: ROW_HEIGHT + 1 });

    expect(hit.rowIndex).toBe(2);
  });

  it('returns none below the last row', () => {
    expect(hitTestGrid({ ...base, rowCount: 1, x: 10, y: 200 }).zone).toBe('none');
  });

  it('keeps frozen columns pinned under horizontal scroll', () => {
    const hit = hitTestGrid({ ...base, scrollLeft: 150, x: 50, y: 40 });

    expect(hit.column?.id).toBe('a');
  });

  it('offsets scrolled columns by the scroll position', () => {
    const hit = hitTestGrid({ ...base, scrollLeft: 50, x: 160, y: 40 });

    expect(hit.column?.id).toBe('c');
  });

  it('returns no column past the last column', () => {
    expect(hitTestGrid({ ...base, x: 350, y: 40 }).zone).toBe('none');
  });
});
