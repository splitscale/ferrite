import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataGridBarChart } from '@/components/data-grid-bar-chart';

const calls: string[] = [];

function createStub() {
  const record = (name: string) => () => {
    calls.push(name);
  };
  return {
    clearRect: record('clearRect'),
    setTransform: record('setTransform'),
    beginPath: record('beginPath'),
    fill: record('fill'),
    fillRect: record('fillRect'),
    roundRect: record('roundRect'),
    fillStyle: '',
  };
}

function countDraws(): number {
  return calls.filter((name) => name === 'fillRect' || name === 'roundRect').length;
}

beforeEach(() => {
  calls.length = 0;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() => createStub()) as unknown as HTMLCanvasElement['getContext'],
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('DataGridBarChart', () => {
  it('draws one bar per value', () => {
    render(<DataGridBarChart values={[1, 2, 3, 4]} />);
    expect(countDraws()).toBe(4);
  });

  it('redraws when values change', () => {
    const { rerender } = render(<DataGridBarChart values={[1, 2]} />);
    rerender(<DataGridBarChart values={[1, 2, 3]} />);
    expect(countDraws()).toBe(5);
  });

  it('exposes a summary aria-label', () => {
    const { getByRole } = render(<DataGridBarChart values={[12, 96, 72]} />);
    expect(getByRole('img').getAttribute('aria-label')).toBe('latest 72, min 12, max 96');
  });

  it('sizes the CSS box and scaled backing store', () => {
    const { getByRole } = render(<DataGridBarChart values={[1]} width={50} height={10} />);
    const canvas = getByRole('img') as HTMLCanvasElement;
    expect(canvas.style.width).toBe('50px');
    expect(canvas.width).toBe(50);
  });
});
