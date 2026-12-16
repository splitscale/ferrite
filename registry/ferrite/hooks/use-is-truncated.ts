"use client";

import { useLayoutEffect, useRef, useState } from 'react';

export function useIsTruncated(text: string) {
  const ref = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;

    if (node) setIsTruncated(node.scrollWidth > node.clientWidth);
  }, [text]);

  return { ref, isTruncated };
}
