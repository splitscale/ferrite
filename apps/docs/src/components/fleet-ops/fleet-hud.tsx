'use client';

import { useRef, type RefObject } from 'react';
import { useFleetHud } from '@/hooks/use-fleet-hud';
import { HUD_CHIPS } from '@/lib/constants/fleet';
import type { DroneStore, HudChipSpec, HudKey, StationStore } from '@/lib/types/fleet';
import type { CanvasGridHandle } from '@splitscale/ferrite-grid';

interface FleetHudProps {
  droneStore: DroneStore;
  stationStore: StationStore;
  droneHandle: RefObject<CanvasGridHandle | null>;
  stationHandle: RefObject<CanvasGridHandle | null>;
  gridsRef: RefObject<HTMLElement | null>;
}

interface HudChipProps {
  spec: HudChipSpec;
  valueNodes: RefObject<Partial<Record<HudKey, HTMLElement | null>>>;
}

function HudChip({ spec, valueNodes }: HudChipProps) {
  return (
    <div
      title={spec.title}
      className={`flex shrink-0 items-baseline justify-between gap-2 whitespace-nowrap rounded-sm border border-border bg-surface-raised px-2 py-0.5 font-mono text-2xs tabular-nums ${spec.widthClass}`}
    >
      <span className="truncate text-fg-muted">{spec.label}</span>
      <span
        ref={(node) => {
          valueNodes.current[spec.key] = node;
        }}
        className="text-fg"
      >
        0
      </span>
    </div>
  );
}

export function FleetHud({ droneStore, stationStore, droneHandle, stationHandle, gridsRef }: FleetHudProps) {
  const valueNodes = useRef<Partial<Record<HudKey, HTMLElement | null>>>({});
  useFleetHud({ droneStore, stationStore, droneHandle, stationHandle, gridsRef, valueNodes });
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Live grid metrics">
      {HUD_CHIPS.map((spec) => (
        <HudChip key={spec.key} spec={spec} valueNodes={valueNodes} />
      ))}
    </div>
  );
}
