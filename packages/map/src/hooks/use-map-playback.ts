"use client";

import { useCallback, useEffect, useState } from "react";
import { PLAYBACK_INTERVAL_MS } from "@/lib/constants/map";

export type MapPlaybackOptions = { min: number; max: number; step: number; initial?: number; intervalMs?: number };

export function useMapPlayback({ min, max, step, initial = min, intervalMs = PLAYBACK_INTERVAL_MS }: MapPlaybackOptions) {
  const [value, setStoredValue] = useState(initial);
  const [isRunning, setIsRunning] = useState(false);
  const isPlaying = isRunning && value < max;

  useEffect(() => {
    if (!isRunning) return;
    if (value >= max) {
      setIsRunning(false);
      return;
    }
    const timer = setTimeout(() => setStoredValue((current) => Math.min(max, current + step)), intervalMs);
    return () => clearTimeout(timer);
  }, [isRunning, value, max, step, intervalMs]);

  const setValue = useCallback((next: number) => {
    setIsRunning(false);
    setStoredValue(next);
  }, []);

  const toggle = useCallback(() => {
    if (!isPlaying && value >= max) setStoredValue(min);
    setIsRunning(!isPlaying);
  }, [isPlaying, value, min, max]);

  return { value, setValue, isPlaying, toggle };
}
