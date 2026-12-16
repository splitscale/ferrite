"use client";

import { useEffect, useRef, useState } from 'react';
import type { CellFlashInput } from '@/lib/types/cell-flash';
import { isFlashTransition } from '@/lib/helpers/cell-flash';

export function useCellFlash({ rowId, value, enabled }: CellFlashInput): number {
  const previous = useRef({ rowId, value });
  const [count, setCount] = useState(0);

  useEffect(() => {
    const before = previous.current;

    previous.current = { rowId, value };

    if (enabled && isFlashTransition(before, { rowId, value })) setCount((current) => current + 1);
  }, [rowId, value, enabled]);

  return count;
}
