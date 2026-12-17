"use client";

import { useEffect, useState } from "react";

export function useIntervalCount(intervalMs: number): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setCount((current) => current + 1), intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return count;
}
