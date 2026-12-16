'use client';

import { memo, useCallback, type Ref } from 'react';
import { CanvasGrid, type CanvasGridCellInfo, type CanvasGridFrame, type CanvasGridHandle } from '@splitscale/ferrite-grid';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { FILL_HEIGHT } from '@/lib/constants/fleet';
import { DRONE_COLUMNS } from '@/lib/helpers/fleet-columns';
import { runDroneFrame } from '@/lib/helpers/fleet-simulation';
import type { DroneRow, DroneStore, StreamState } from '@/lib/types/fleet';

interface DroneGridProps {
  store: DroneStore;
  stream: StreamState;
  handleRef: Ref<CanvasGridHandle>;
  height: number | typeof FILL_HEIGHT;
  onCellClick: (info: CanvasGridCellInfo<DroneRow>, event: ReactMouseEvent<HTMLElement>) => void;
  onCellContextMenu: (info: CanvasGridCellInfo<DroneRow> | null, event: ReactMouseEvent<HTMLElement>) => void;
}

function DroneGridView({ store, stream, handleRef, height, onCellClick, onCellContextMenu }: DroneGridProps) {
  const handleBeforePaint = useCallback((frame: CanvasGridFrame) => runDroneFrame({ store, stream, frame }), [store, stream]);
  return (
    <CanvasGrid
      store={store}
      columns={DRONE_COLUMNS}
      ariaLabel="Drone fleet"
      height={height}
      numFrozenColumns={1}
      enableRowSelection
      onBeforePaint={handleBeforePaint}
      onCellClick={onCellClick}
      onCellContextMenu={onCellContextMenu}
      handleRef={handleRef}
    />
  );
}

export const DroneGrid = memo(DroneGridView);
