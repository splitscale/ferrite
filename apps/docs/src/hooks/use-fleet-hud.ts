import { useEffect, type RefObject } from 'react';
import { HUD_CHIPS, HUD_INTERVAL_MS } from '@/lib/constants/fleet';
import { buildHudSnapshot } from '@/lib/helpers/fleet-hud';
import type { DroneStore, HudKey, StationStore } from '@/lib/types/fleet';
import type { CanvasGridHandle } from '@splitscale/ferrite-grid';

interface FleetHudInput {
  readonly droneStore: DroneStore;
  readonly stationStore: StationStore;
  readonly droneHandle: RefObject<CanvasGridHandle | null>;
  readonly stationHandle: RefObject<CanvasGridHandle | null>;
  readonly gridsRef: RefObject<HTMLElement | null>;
  readonly valueNodes: RefObject<Partial<Record<HudKey, HTMLElement | null>>>;
}

const ZERO_STATS = { fps: 0, frameP95Ms: 0, drawMs: 0, visibleRows: 0, cellsPainted: 0, hostRenders: 0 };

export function useFleetHud({
  droneStore,
  stationStore,
  droneHandle,
  stationHandle,
  gridsRef,
  valueNodes,
}: FleetHudInput): void {
  useEffect(() => {
    let mutations = 0;
    let lastTime = performance.now();
    let lastUpdates = droneStore.getUpdateCount() + stationStore.getUpdateCount();
    let lastPainted = 0;
    let frame = 0;
    const observer = new MutationObserver((records) => {
      mutations += records.length;
    });
    if (gridsRef.current) {
      observer.observe(gridsRef.current, { subtree: true, childList: true, attributes: true, characterData: true });
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - lastTime < HUD_INTERVAL_MS) return;
      const updates = droneStore.getUpdateCount() + stationStore.getUpdateCount();
      const drone = droneHandle.current?.getStats() ?? ZERO_STATS;
      const station = stationHandle.current?.getStats() ?? ZERO_STATS;
      const painted = drone.cellsPainted + station.cellsPainted;
      const snapshot = buildHudSnapshot({
        total: droneStore.getTotalRowCount(),
        live: droneStore.getRowCount(),
        hydrated: droneStore.getHydratedRowCount(),
        drone,
        station,
        paintedDelta: painted - lastPainted,
        updatesDelta: updates - lastUpdates,
        elapsedMs: now - lastTime,
        mutationsDelta: mutations,
      });
      lastTime = now;
      lastUpdates = updates;
      mutations = 0;
      lastPainted = painted;
      HUD_CHIPS.forEach(({ key }) => {
        const node = valueNodes.current?.[key];
        if (node) node.textContent = snapshot[key];
      });
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [droneStore, stationStore, droneHandle, stationHandle, gridsRef, valueNodes]);
}
