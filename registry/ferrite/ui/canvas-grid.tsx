'use client';

import { memo, useImperativeHandle, useMemo, useRef } from 'react';
import type { ReactElement } from 'react';
import { useCanvasGridEngine } from '@/registry/ferrite/hooks/use-canvas-grid-engine';
import { DEFAULT_GRID_HEIGHT } from '@/registry/ferrite/lib/constants/canvas-grid';
import type { CanvasGridProps } from '@/registry/ferrite/lib/types/canvas-grid';

function CanvasGridHost<Row>(props: CanvasGridProps<Row>): ReactElement {
  const { store, columns, ariaLabel, height = DEFAULT_GRID_HEIGHT, enableRowSelection = false, handleRef } = props;
  const wrapper = useRef<HTMLDivElement | null>(null);
  const viewport = useRef<HTMLDivElement | null>(null);
  const spacer = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const liveRegion = useRef<HTMLDivElement | null>(null);
  const refs = useMemo(() => ({ wrapper, viewport, spacer, canvas, liveRegion }), []);
  const engine = useCanvasGridEngine({ props, refs });

  useImperativeHandle(handleRef, () => engine.handle, [engine]);

  return (
    <div
      ref={wrapper}
      data-slot="canvas-grid"
      className="relative overflow-hidden rounded-sm border border-border bg-surface-raised"
      style={{ height }}
    >
      <div
        ref={viewport}
        data-slot="canvas-grid-viewport"
        role="grid"
        aria-label={ariaLabel}
        aria-rowcount={store.getTotalRowCount()}
        aria-colcount={columns.length + (enableRowSelection ? 1 : 0)}
        aria-multiselectable={enableRowSelection}
        tabIndex={0}
        className="absolute inset-0 overflow-auto outline-none"
        {...engine.handlers}
      >
        <div ref={spacer} data-slot="canvas-grid-spacer" aria-hidden="true" className="pointer-events-none" />
      </div>
      <canvas
        ref={canvas}
        data-slot="canvas-grid-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0"
      />
      <div ref={liveRegion} aria-live="polite" className="sr-only" />
    </div>
  );
}

export const CanvasGrid = memo(CanvasGridHost) as <Row>(props: CanvasGridProps<Row>) => ReactElement;
