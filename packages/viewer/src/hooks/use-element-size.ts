"use client";

import { useEffect, useState, type RefObject } from "react";
import type { Size } from "@/lib/types/viewer";

const NO_SIZE: Size = { width: 0, height: 0 };

export function useElementSize(ref: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState(NO_SIZE);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
