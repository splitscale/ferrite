import { act, render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CanvasGrid } from '@/components/canvas-grid';
import { createCanvasGridStore } from '@/lib/canvas-grid-store';
import { paintText } from '@/lib/canvas-painters';
import type { CanvasGridColumn, CanvasGridHandle } from '@/lib/types/canvas-grid';

type Row = { label: string };

const columns: readonly CanvasGridColumn<Row>[] = [
  {
    id: 'label',
    header: 'Label',
    width: 160,
    getText: (row) => row.label,
    paint: (context) => paintText(context, { text: context.row.label }),
  },
];

function createStubContext(): CanvasRenderingContext2D {
  return new Proxy(
    {},
    {
      get: (target: Record<string, unknown>, key: string) => {
        if (key === 'measureText') return () => ({ width: 10 });
        if (key in target) return target[key];
        return vi.fn();
      },
      set: (target: Record<string, unknown>, key: string, value: unknown) => {
        target[key] = value;
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
}

const makeStore = (rowCount: number) =>
  createCanvasGridStore<Row>({ rowCount, createRow: (rowId) => ({ label: `r${rowId}` }) });

describe('CanvasGrid component', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => createStubContext() as unknown as RenderingContext,
    );
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the grid roles and slots', () => {
    const { container } = render(<CanvasGrid store={makeStore(5)} columns={columns} ariaLabel="Test grid" />);

    expect(container.querySelector('[data-slot="canvas-grid"]')).not.toBeNull();
    expect(container.querySelector('[role="grid"]')?.getAttribute('aria-label')).toBe('Test grid');
  });

  it('keeps host renders at one across store mutations and scrolls', () => {
    const store = makeStore(1000);
    const handleRef = createRef<CanvasGridHandle>();
    const { container } = render(
      <CanvasGrid store={store} columns={columns} ariaLabel="Test grid" handleRef={handleRef} />,
    );
    const viewport = container.querySelector('[role="grid"]') as HTMLElement;

    act(() => {
      for (let step = 0; step < 50; step++) {
        store.prependRow();
        store.touch(step, ['label']);
        store.setSelectedIds([step]);
        viewport.scrollTop = step * 40;
        viewport.dispatchEvent(new Event('scroll'));
      }
    });

    expect(handleRef.current?.getStats().hostRenders).toBe(1);
  });

  it('renders again only when props change', () => {
    const store = makeStore(10);
    const handleRef = createRef<CanvasGridHandle>();
    const { rerender } = render(<CanvasGrid store={store} columns={columns} ariaLabel="A" handleRef={handleRef} />);

    rerender(<CanvasGrid store={store} columns={columns} ariaLabel="B" handleRef={handleRef} />);

    expect(handleRef.current?.getStats().hostRenders).toBe(2);
  });
});
