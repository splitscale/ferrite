'use client';

import { useRef, useState, type ReactNode } from 'react';
import { createCanvasGridStore, type CanvasGridHandle } from '@splitscale/ferrite-grid';
import { BulkActionBar } from '@/components/fleet-ops/bulk-action-bar';
import { DroneContextMenu } from '@/components/fleet-ops/drone-context-menu';
import { FleetHud } from '@/components/fleet-ops/fleet-hud';
import { FleetToolbar } from '@/components/fleet-ops/fleet-toolbar';
import { StationGrid } from '@/components/fleet-ops/station-grid';
import { DRONE_GRID_HEIGHT, DRONE_TOTAL, FILL_HEIGHT, STATION_GRID_HEIGHT, STATION_TOTAL } from '@/lib/constants/fleet';
import { createDroneRow, createStationRow } from '@/lib/helpers/fleet-data';
import { createStreamState } from '@/lib/helpers/fleet-simulation';

export interface FleetOpsProps {
  layout?: 'inline' | 'workspace';
}

interface GridPanelProps {
  title: string;
  className?: string;
  children: ReactNode;
}

function GridPanel({ title, className = '', children }: GridPanelProps) {
  return (
    <section className={`flex min-h-0 min-w-0 flex-col gap-1 ${className}`}>
      <h3 className="text-2xs font-medium uppercase tracking-wide text-fg-muted">{title}</h3>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}

export function FleetOps({ layout = 'inline' }: FleetOpsProps) {
  const [droneStore] = useState(() => createCanvasGridStore({ rowCount: DRONE_TOTAL, createRow: createDroneRow }));
  const [stationStore] = useState(() => createCanvasGridStore({ rowCount: STATION_TOTAL, createRow: createStationRow }));
  const [stream] = useState(createStreamState);
  const droneHandle = useRef<CanvasGridHandle | null>(null);
  const stationHandle = useRef<CanvasGridHandle | null>(null);
  const gridsRef = useRef<HTMLDivElement | null>(null);
  const isWorkspace = layout === 'workspace';
  const droneHeight = isWorkspace ? FILL_HEIGHT : DRONE_GRID_HEIGHT;
  const stationHeight = isWorkspace ? FILL_HEIGHT : STATION_GRID_HEIGHT;

  return (
    <div className={`flex w-full min-w-0 flex-col gap-2 bg-surface text-fg ${isWorkspace ? 'h-full p-2' : ''}`}>
      <FleetHud
        droneStore={droneStore}
        stationStore={stationStore}
        droneHandle={droneHandle}
        stationHandle={stationHandle}
        gridsRef={gridsRef}
      />
      <FleetToolbar store={droneStore} stream={stream} />
      <BulkActionBar store={droneStore} />
      <div
        ref={gridsRef}
        className={`flex min-h-0 gap-2 ${isWorkspace ? 'flex-1 flex-col lg:flex-row' : 'flex-col'}`}
      >
        <GridPanel title="Drone fleet" className={isWorkspace ? 'flex-[2] lg:flex-[8]' : ''}>
          <DroneContextMenu store={droneStore} stream={stream} handleRef={droneHandle} height={droneHeight} />
        </GridPanel>
        <GridPanel title="Base stations" className={isWorkspace ? 'flex-1 lg:flex-[4]' : ''}>
          <StationGrid store={stationStore} stream={stream} handleRef={stationHandle} height={stationHeight} />
        </GridPanel>
      </div>
    </div>
  );
}
