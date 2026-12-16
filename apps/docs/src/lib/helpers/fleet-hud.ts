import { MS_PER_SECOND } from '@/lib/constants/fleet';
import type { HudKey } from '@/lib/types/fleet';
import type { CanvasGridStats } from '@splitscale/ferrite-grid';

const MS_DIGITS = 1;
const FPS_DIGITS = 0;

interface HudSnapshotInput {
  readonly total: number;
  readonly live: number;
  readonly hydrated: number;
  readonly drone: CanvasGridStats;
  readonly station: CanvasGridStats;
  readonly updatesDelta: number;
  readonly paintedDelta: number;
  readonly elapsedMs: number;
  readonly mutationsDelta: number;
}

const COUNT_FORMAT = new Intl.NumberFormat('en-US');

export function formatCount(value: number): string {
  return COUNT_FORMAT.format(Math.round(value));
}

function perSecond({ delta, elapsedMs }: { delta: number; elapsedMs: number }): number {
  return elapsedMs > 0 ? (delta * MS_PER_SECOND) / elapsedMs : 0;
}

export function buildHudSnapshot(input: HudSnapshotInput): Readonly<Record<HudKey, string>> {
  return {
    rows: `${formatCount(input.live)} / ${formatCount(input.total)}`,
    hydrated: formatCount(input.hydrated),
    fps: input.drone.fps.toFixed(FPS_DIGITS),
    p95: `${input.drone.frameP95Ms.toFixed(MS_DIGITS)} ms`,
    draw: `${input.drone.drawMs.toFixed(MS_DIGITS)} ms`,
    updates: formatCount(perSecond({ delta: input.updatesDelta, elapsedMs: input.elapsedMs })),
    painted: formatCount(perSecond({ delta: input.paintedDelta, elapsedMs: input.elapsedMs })),
    mutations: formatCount(perSecond({ delta: input.mutationsDelta, elapsedMs: input.elapsedMs })),
    renders: formatCount(input.drone.hostRenders),
  };
}
