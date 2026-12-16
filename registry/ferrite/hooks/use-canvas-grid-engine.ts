'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useLatestRef } from '@/registry/ferrite/hooks/use-latest-ref';
import { createCanvasGridEngine } from '@/registry/ferrite/lib/canvas-grid-engine';
import type { CanvasGridEngine } from '@/registry/ferrite/lib/canvas-grid-engine';
import type { CanvasGridProps } from '@/registry/ferrite/lib/types/canvas-grid';

export interface CanvasGridEngineRefs {
  readonly wrapper: RefObject<HTMLDivElement | null>;
  readonly viewport: RefObject<HTMLDivElement | null>;
  readonly spacer: RefObject<HTMLDivElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
  readonly liveRegion: RefObject<HTMLDivElement | null>;
}

export interface UseCanvasGridEngineOptions<Row> {
  readonly props: CanvasGridProps<Row>;
  readonly refs: CanvasGridEngineRefs;
}

function requireElement<Element>(ref: RefObject<Element | null>): Element {
  if (ref.current === null) throw new Error('CanvasGrid elements are not mounted');

  return ref.current;
}

export function useCanvasGridEngine<Row>({
  props,
  refs,
}: UseCanvasGridEngineOptions<Row>): CanvasGridEngine {
  const propsRef = useLatestRef(props);
  const hostRenders = useRef(0);
  const [engine] = useState(() =>
    createCanvasGridEngine<Row>({
      getElements: () => ({
        wrapper: requireElement(refs.wrapper),
        viewport: requireElement(refs.viewport),
        spacer: requireElement(refs.spacer),
        canvas: requireElement(refs.canvas),
        liveRegion: requireElement(refs.liveRegion),
      }),
      getProps: () => propsRef.current,
      getHostRenders: () => hostRenders.current,
    }),
  );

  useLayoutEffect(() => {
    hostRenders.current += 1;
  });

  useLayoutEffect(() => engine.mount(), [engine]);

  useLayoutEffect(() => {
    engine.refreshProps();
  }, [engine, props.store, props.columns, props.numFrozenColumns, props.enableRowSelection, props.rowHeight]);

  return engine;
}
