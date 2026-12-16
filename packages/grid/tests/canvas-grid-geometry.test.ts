import { describe, expect, it } from 'vitest';
import { MAX_SPACER_HEIGHT } from '@/lib/constants/canvas-grid';
import {
  buildLayout,
  computeScrollTarget,
  getContentHeight,
  getSpacerHeight,
  getVisibleRange,
  scrollTopToVirtualTop,
  virtualTopToScrollTop,
} from '@/lib/helpers/canvas-grid-geometry';

const ROW_HEIGHT = 28;
const CLIENT_HEIGHT = 480;
const HUGE_ROWS = 2_000_000;
const hugeContent = getContentHeight({ rowCount: HUGE_ROWS, rowHeight: ROW_HEIGHT, headerHeight: ROW_HEIGHT });
const noop = () => undefined;

describe('canvas grid geometry', () => {
  it('does not clamp the spacer below the browser limit', () => {
    expect(getSpacerHeight(1000)).toBe(1000);
  });

  it('clamps the spacer above the browser limit', () => {
    expect(getSpacerHeight(hugeContent)).toBe(MAX_SPACER_HEIGHT);
  });

  it('maps scroll top identically when content is small', () => {
    expect(scrollTopToVirtualTop({ scrollTop: 300, contentHeight: 5000, clientHeight: CLIENT_HEIGHT })).toBe(300);
  });

  it('reaches the first row at scroll top zero for 2M rows', () => {
    const virtualTop = scrollTopToVirtualTop({ scrollTop: 0, contentHeight: hugeContent, clientHeight: CLIENT_HEIGHT });
    const range = getVisibleRange({ virtualTop, clientHeight: CLIENT_HEIGHT, headerHeight: ROW_HEIGHT, rowHeight: ROW_HEIGHT, rowCount: HUGE_ROWS });

    expect(range.first).toBe(0);
  });

  it('reaches the last row at max scroll for 2M rows', () => {
    const maxScroll = MAX_SPACER_HEIGHT - CLIENT_HEIGHT;
    const virtualTop = scrollTopToVirtualTop({ scrollTop: maxScroll, contentHeight: hugeContent, clientHeight: CLIENT_HEIGHT });
    const range = getVisibleRange({ virtualTop, clientHeight: CLIENT_HEIGHT, headerHeight: ROW_HEIGHT, rowHeight: ROW_HEIGHT, rowCount: HUGE_ROWS });

    expect(range.last).toBe(HUGE_ROWS - 1);
  });

  it('round-trips virtual and physical scroll positions', () => {
    const virtualTop = 12_345_678;
    const scrollTop = virtualTopToScrollTop({ virtualTop, contentHeight: hugeContent, clientHeight: CLIENT_HEIGHT });

    expect(scrollTopToVirtualTop({ scrollTop, contentHeight: hugeContent, clientHeight: CLIENT_HEIGHT })).toBeCloseTo(virtualTop, 3);
  });

  it('returns an empty range for no rows', () => {
    const range = getVisibleRange({ virtualTop: 0, clientHeight: CLIENT_HEIGHT, headerHeight: ROW_HEIGHT, rowHeight: ROW_HEIGHT, rowCount: 0 });

    expect(range.last).toBeLessThan(range.first);
  });

  it('lays out a checkbox column first and freezes it', () => {
    const layout = buildLayout({
      columns: [{ id: 'a', header: 'A', width: 100, paint: noop }],
      numFrozenColumns: 0,
      enableRowSelection: true,
    });

    expect(layout.columns[0]?.isCheckbox).toBe(true);
    expect(layout.frozenWidth).toBe(32);
    expect(layout.columns[1]?.x).toBe(32);
  });

  it('scrolls a right-hand column into view horizontally', () => {
    const layout = buildLayout({
      columns: [
        { id: 'a', header: 'A', width: 200, paint: noop },
        { id: 'b', header: 'B', width: 200, paint: noop },
        { id: 'c', header: 'C', width: 200, paint: noop },
      ],
      numFrozenColumns: 1,
      enableRowSelection: false,
    });

    const target = computeScrollTarget({
      position: { rowIndex: 0, dataIndex: 2 },
      layout,
      dataColumnLayoutIndex: 2,
      virtualTop: 0,
      scrollLeft: 0,
      clientWidth: 400,
      clientHeight: CLIENT_HEIGHT,
      headerHeight: ROW_HEIGHT,
      rowHeight: ROW_HEIGHT,
    });

    expect(target.scrollLeft).toBe(200);
  });
});
