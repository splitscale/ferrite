'use client';

import { useLayoutEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';

export function useLatestRef<Value>(value: Value): MutableRefObject<Value> {
  const ref = useRef(value);

  useLayoutEffect(() => {
    ref.current = value;
  });

  return ref;
}
