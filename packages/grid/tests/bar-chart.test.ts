import { describe, expect, it } from 'vitest';
import { computeBars, summarizeValues } from '@/lib/helpers/bar-chart';

const BASE = { min: 0, max: 100, width: 10, height: 20, barGap: 0 };

function firstBar(options: Parameters<typeof computeBars>[0]) {
  return computeBars(options)[0]!;
}

describe('computeBars', () => {
  it('returns one bar per value', () => {
    expect(computeBars({ ...BASE, values: [1, 2, 3] })).toHaveLength(3);
  });

  it('returns no bars for empty values', () => {
    expect(computeBars({ ...BASE, values: [] })).toEqual([]);
  });

  it('clamps negative values to min height', () => {
    const bar = firstBar({ ...BASE, values: [-50] });
    expect(bar.height).toBe(1);
  });

  it('clamps values above max to full height', () => {
    const bar = firstBar({ ...BASE, values: [500] });
    expect(bar.height).toBe(20);
    expect(bar.y).toBe(0);
  });

  it('keeps zero values visible at 1px', () => {
    const bar = firstBar({ ...BASE, values: [0] });
    expect(bar.height).toBe(1);
    expect(bar.y).toBe(19);
  });

  it('scales height by ratio within min and max', () => {
    const bar = firstBar({ ...BASE, values: [50] });
    expect(bar.height).toBe(10);
  });

  it('accounts for gaps in bar width and position', () => {
    const bars = computeBars({ ...BASE, values: [1, 2, 3], width: 11, barGap: 1 });
    expect(bars.map((bar) => bar.width)).toEqual([3, 3, 3]);
    expect(bars.map((bar) => bar.x)).toEqual([0, 4, 8]);
  });

  it('uses minimum height when range is empty', () => {
    const bar = firstBar({ ...BASE, values: [5], min: 5, max: 5 });
    expect(bar.height).toBe(1);
  });
});

describe('summarizeValues', () => {
  it('summarizes latest, min and max', () => {
    expect(summarizeValues([12, 96, 72])).toBe('latest 72, min 12, max 96');
  });
});
