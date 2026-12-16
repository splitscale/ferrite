"use client";

import { useEffect, useRef } from 'react';
import type { VisibleRange } from '@/registry/ferrite/lib/types/visible-range';

interface UseVisibleRangeOptions {
  range: { startIndex: number; endIndex: number } | null;
  onChange: ((range: VisibleRange) => void) | undefined;
}

export function useVisibleRange({ range, onChange }: UseVisibleRangeOptions) {
  const onChangeRef = useRef(onChange);
  const lastRef = useRef<VisibleRange | null>(null);

  onChangeRef.current = onChange;

  const start = range?.startIndex;
  const end = range?.endIndex;

  useEffect(() => {
    if (start === undefined || end === undefined) return;

    const last = lastRef.current;

    if (last?.start === start && last.end === end) return;

    lastRef.current = { start, end };

    onChangeRef.current?.({ start, end });
  }, [start, end]);
}
