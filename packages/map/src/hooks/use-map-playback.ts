"use client";

import { useCallback, useEffect, useState } from "react";
import { PLAYBACK_INTERVAL_MS } from "@/lib/constants/map";

export type MapPlaybackOptions = { min: number; max: number; step: number; initial?: number; intervalMs?: number };

export function useMapPlayback({ min, max, step, initial = min, intervalMs = PLAYBACK_INTERVAL_MS }: MapPlaybackOptions) {
  const [value, setValue] = useState(initial);
  const [isRunning, setIsRunning] = useState(false);
  const isPlaying = isRunning && value < max;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => setValue((current) => Math.min(max, current + step)), intervalMs);
    return () => clearTimeout(timer);
  }, [isPlaying, value, max, step, intervalMs]);

  const toggle = useCallback(() => {
    if (!isPlaying && value >= max) setValue(min);
    setIsRunning(!isPlaying);
  }, [isPlaying, value, min, max]);

  return { value, setValue, isPlaying, toggle };
}
