import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createCellStore } from '@/lib/cell-store';
import { useLazyWindow } from '@/hooks/use-lazy-window';

type Row = { name: string };

const flush = () => act(async () => {
  await Promise.resolve();
});

describe('useLazyWindow', () => {
  it('fetches a page again after it was aborted by leaving the range', async () => {
    const store = createCellStore<Row>();
    const requestedPages: number[] = [];
    const signals: AbortSignal[] = [];
    const fetchPage = vi.fn((page: number, _size: number, signal: AbortSignal) => {
      requestedPages.push(page);
      signals.push(signal);
      return new Promise<Array<{ id: string } & Row>>(() => {});
    });
    const protectedIds = new Set<string>();

    const { rerender } = renderHook(
      ({ start }) =>
        useLazyWindow({
          store,
          start,
          visibleCount: 10,
          totalCount: 1000,
          pageSize: 10,
          protectedIds,
          fetchPage,
        }),
      { initialProps: { start: 0 } }
    );

    expect(requestedPages.filter((p) => p === 0)).toHaveLength(1);

    rerender({ start: 500 });
    expect(signals[0]?.aborted).toBe(true);

    rerender({ start: 0 });
    expect(requestedPages.filter((p) => p === 0)).toHaveLength(2);
  });

  it('drops responses that resolve after clearAll', async () => {
    const store = createCellStore<Row>();
    let resolveFirst: (rows: Array<{ id: string } & Row>) => void = () => {};
    const fetchPage = vi
      .fn()
      .mockImplementationOnce(
        () => new Promise((resolve) => { resolveFirst = resolve; })
      )
      .mockResolvedValue([]);
    const protectedIds = new Set<string>();

    renderHook(() =>
      useLazyWindow({
        store,
        start: 0,
        visibleCount: 1,
        totalCount: 1,
        pageSize: 1,
        protectedIds,
        fetchPage,
      })
    );

    act(() => store.clearAll());
    resolveFirst([{ id: 'stale', name: 'stale' }]);
    await flush();

    expect(store.getCell('stale', 'name')).toBeUndefined();
  });

  it('surfaces fetch errors and retries', async () => {
    const store = createCellStore<Row>();
    const fetchPage = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue([{ id: 'a', name: 'A' }]);
    const protectedIds = new Set<string>();

    const { result } = renderHook(() =>
      useLazyWindow({
        store,
        start: 0,
        visibleCount: 1,
        totalCount: 1,
        pageSize: 1,
        protectedIds,
        fetchPage,
      })
    );

    await flush();
    await flush();
    expect(result.current.error).toBeInstanceOf(Error);

    act(() => result.current.retry());
    await flush();
    await flush();
    expect(result.current.error).toBeNull();
    expect(store.getCell('a', 'name')).toBe('A');
  });
});
