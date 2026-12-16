import { describe, expect, it, vi } from 'vitest';
import { createCellStore } from '@/lib/cell-store';

type Row = { name: string; value: number };

const makeRows = (count: number, prefix = 'r') =>
  Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}`, name: `n${i}`, value: i }));

describe('cellStore', () => {
  it('setCell notifies only the matching cell listeners', () => {
    const store = createCellStore<Row>();
    store.hydratePage(0, 2, makeRows(2));
    const target = vi.fn();
    const sameRowOtherColumn = vi.fn();
    const otherRow = vi.fn();
    store.subscribe('r0', 'value', target);
    store.subscribe('r0', 'name', sameRowOtherColumn);
    store.subscribe('r1', 'value', otherRow);

    store.setCell('r0', 'value', 99);

    expect(target).toHaveBeenCalledTimes(1);
    expect(sameRowOtherColumn).not.toHaveBeenCalled();
    expect(otherRow).not.toHaveBeenCalled();
    expect(store.getCell('r0', 'value')).toBe(99);
  });

  it('hydratePage notifies row-index listeners', () => {
    const store = createCellStore<Row>();
    const waiting = vi.fn();
    const outside = vi.fn();
    store.subscribeRowIndex(1, waiting);
    store.subscribeRowIndex(10, outside);

    store.hydratePage(0, 2, makeRows(2));

    expect(waiting).toHaveBeenCalledTimes(1);
    expect(outside).not.toHaveBeenCalled();
    expect(store.getRowIdAt(1)).toBe('r1');
  });

  it('evictDistantPages keeps protected rows and drops index entries for the rest', () => {
    const store = createCellStore<Row>();
    store.hydratePage(0, 2, makeRows(2, 'a'));
    store.hydratePage(10, 2, makeRows(2, 'b'));
    const indexListener = vi.fn();
    store.subscribeRowIndex(0, indexListener);

    store.evictDistantPages(10, 1, new Set(['a1']));

    expect(store.getRowIdAt(0)).toBeUndefined();
    expect(store.getRowIdAt(1)).toBe('a1');
    expect(store.getCell('a1', 'name')).toBe('n1');
    expect(store.getCell('a0', 'name')).toBeUndefined();
    expect(store.isRowLoaded(20)).toBe(true);
    expect(indexListener).toHaveBeenCalledTimes(1);
  });

  it('clearAll bumps generation and notifies listeners', () => {
    const store = createCellStore<Row>();
    store.hydratePage(0, 1, makeRows(1));
    const cell = vi.fn();
    const index = vi.fn();
    const generation = vi.fn();
    store.subscribe('r0', 'name', cell);
    store.subscribeRowIndex(0, index);
    store.subscribeGeneration(generation);

    const before = store.getGeneration();
    store.clearAll();

    expect(store.getGeneration()).toBe(before + 1);
    expect(cell).toHaveBeenCalledTimes(1);
    expect(index).toHaveBeenCalledTimes(1);
    expect(generation).toHaveBeenCalledTimes(1);
    expect(store.getRowIdAt(0)).toBeUndefined();
  });
});
