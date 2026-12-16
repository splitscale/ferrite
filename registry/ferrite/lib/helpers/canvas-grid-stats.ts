import { FRAME_PERCENTILE, MS_PER_SECOND } from '@/registry/ferrite/lib/constants/canvas-grid';
import type { FrameStatsSnapshot } from '@/registry/ferrite/lib/types/canvas-grid-engine';

export function computeFrameStats(intervals: readonly number[]): FrameStatsSnapshot {
  if (intervals.length === 0) return { fps: 0, frameP95Ms: 0 };

  const mean = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
  const sorted = [...intervals].sort((left, right) => left - right);
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * FRAME_PERCENTILE) - 1);

  return {
    fps: mean === 0 ? 0 : Math.round(MS_PER_SECOND / mean),
    frameP95Ms: sorted[index] ?? 0,
  };
}
