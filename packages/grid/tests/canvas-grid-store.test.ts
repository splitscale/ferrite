import { describe, expect, it, vi } from 'vitest';
import { createCanvasGridStore } from '@/lib/canvas-grid-store';

const makeStore = (rowCount: number) =>
  createCanvasGridStore({ rowCount, createRow: (rowId) => ({ rowId, even: rowId % 2 === 0 }) });

describe('canvas grid store', () => {
  it('prependRow puts a fresh id first and returns it', () => {
    const store = makeStore(3);

    const rowId = store.prependRow();

    expect(rowId).toBe(3);
    expect(store.getRowIdAt(0)).toBe(3);
    expect(store.getRowIdAt(1)).toBe(0);
    expect(store.getRowCount()).toBe(4);
  });

  it('appendRows grows past the initial capacity', () => {
    const store = makeStore(2);

    store.appendRows(1000);

    expect(store.getRowCount()).toBe(1002);
    expect(store.getRowIdAt(1001)).toBe(1001);
    expect(store.getRowIdAt(1)).toBe(1);
  });

  it('removeRows compacts remaining ids in order', () => {
    const store = makeStore(6);

    store.removeRows(new Set([1, 4]));

    expect([0, 1, 2, 3].map((index) => store.getRowIdAt(index))).toEqual([0, 2, 3, 5]);
    expect(store.getRowCount()).toBe(4);
  });

  it('removeRows deletes hydrated rows and selection entries', () => {
    const store = makeStore(4);
    store.getRow(1);
    store.setSelectedIds([1, 2]);

    store.removeRows(new Set([1]));

    expect(store.getHydratedRowCount()).toBe(0);
    expect([...store.getSelectedIds()]).toEqual([2]);
  });

  it('never reuses ids after removal', () => {
    const store = makeStore(3);
    store.removeLastRows(2);

    expect(store.prependRow()).toBe(3);
  });

  it('removeLastRows drops the tail', () => {
    const store = makeStore(5);

    store.removeLastRows(2);

    expect(store.getRowCount()).toBe(3);
    expect(store.getRowIdAt(2)).toBe(2);
  });

  it('setFilter narrows rowCount but keeps the total', () => {
    const store = makeStore(10);

    store.setFilter((row) => row.even);

    expect(store.getRowCount()).toBe(5);
    expect(store.getTotalRowCount()).toBe(10);
    expect(store.getRowIdAt(1)).toBe(2);
  });

  it('setFilter honours the scan limit', () => {
    const store = makeStore(100);

    store.setFilter(() => true, 10);

    expect(store.getRowCount()).toBe(10);
  });

  it('setFilter null clears the filter', () => {
    const store = makeStore(10);
    store.setFilter((row) => row.even);

    store.setFilter(null);

    expect(store.getRowCount()).toBe(10);
  });

  it('re-applies the active filter after append', () => {
    const store = makeStore(4);
    store.setFilter((row) => row.even);

    store.appendRows(4);

    expect(store.getRowCount()).toBe(4);
  });

  it('removeRows drops ids from the active filter', () => {
    const store = makeStore(6);
    store.setFilter((row) => row.even);

    store.removeRows(new Set([2]));

    expect(store.getRowCount()).toBe(2);
  });

  it('hydrates rows lazily for 500k rows', () => {
    const createRow = vi.fn((rowId: number) => ({ rowId }));
    const store = createCanvasGridStore({ rowCount: 500_000, createRow });

    store.getRow(10);
    store.getRow(10);
    store.getRow(499_999);

    expect(store.getHydratedRowCount()).toBe(2);
    expect(createRow).toHaveBeenCalledTimes(2);
  });

  it('keeps the selection reference stable until it changes', () => {
    const store = makeStore(5);
    const first = store.getSelectedIds();

    expect(store.getSelectedIds()).toBe(first);

    store.setSelectedIds([1]);

    expect(store.getSelectedIds()).not.toBe(first);
  });

  it('notifies selection listeners on selection change', () => {
    const store = makeStore(5);
    const listener = vi.fn();
    store.subscribeSelection(listener);

    store.setSelectedIds([2]);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('notifies row count listeners when the count changes', () => {
    const store = makeStore(5);
    const listener = vi.fn();
    const unsubscribe = store.subscribeRowCount(listener);

    store.appendRows(1);
    unsubscribe();
    store.appendRows(1);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('bumps the version on every mutation', () => {
    const store = makeStore(5);
    const before = store.getVersion();

    store.touch(0, ['a']);

    expect(store.getVersion()).toBeGreaterThan(before);
  });

  it('touch records time per cell and counts one update', () => {
    const store = makeStore(5);

    store.touch(2, ['a', 'b']);

    expect(store.getTouchedAt(2, 'a')).toBeGreaterThan(0);
    expect(store.getTouchedAt(2, 'c')).toBe(0);
    expect(store.getUpdateCount()).toBe(1);
  });

  it('drops expired touches', () => {
    const now = vi.spyOn(performance, 'now');
    const store = makeStore(5);
    now.mockReturnValue(1000);
    store.touch(0, ['a']);

    now.mockReturnValue(5000);
    store.touch(1, ['a']);

    expect(store.getTouchedAt(0, 'a')).toBe(0);
    expect(store.getTouchedAt(1, 'a')).toBe(5000);
    now.mockRestore();
  });
});
