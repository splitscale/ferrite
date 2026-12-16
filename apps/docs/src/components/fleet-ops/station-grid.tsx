'use client';

import { memo, useCallback, type Ref } from 'react';
import { CanvasGrid, type CanvasGridFrame, type CanvasGridHandle } from '@splitscale/ferrite-grid';
import { FILL_HEIGHT } from '@/lib/constants/fleet';
import { STATION_COLUMNS } from '@/lib/helpers/fleet-columns';
import { runStationFrame } from '@/lib/helpers/fleet-simulation';
import type { StationStore, StreamState } from '@/lib/types/fleet';

interface StationGridProps {
  store: StationStore;
  stream: StreamState;
  handleRef: Ref<CanvasGridHandle>;
  height: number | typeof FILL_HEIGHT;
}

function StationGridView({ store, stream, handleRef, height }: StationGridProps) {
  const handleBeforePaint = useCallback((frame: CanvasGridFrame) => runStationFrame({ store, stream, frame }), [store, stream]);
  return (
    <CanvasGrid
      store={store}
      columns={STATION_COLUMNS}
      ariaLabel="Base stations"
      height={height}
      onBeforePaint={handleBeforePaint}
      handleRef={handleRef}
    />
  );
}

export const StationGrid = memo(StationGridView);
