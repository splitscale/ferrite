"use client";

import { useCallback, useMemo, useState } from 'react';
import { Badge, Button } from '@splitscale/ferrite';
import { DataGrid, createCellStore, type DataGridColumn } from '@splitscale/ferrite-grid';
import { CircleCheck, CircleSlash, Power } from 'lucide-react';
import { useSensorLiveUpdates } from '@/hooks/use-sensor-live-updates';
import {
  SENSOR_FETCH_DELAY_MS,
  SENSOR_TOTAL_ROWS,
  SPARKLINE_BAR_WIDTH,
  SPARKLINE_HEIGHT,
  SPARKLINE_WIDTH,
  generateSensorRows,
  isDescending,
  sparklineBars,
  toggleActuator,
  type SensorActuator,
  type SensorRow,
  type SortDirectionState,
} from '@/lib/helpers/sensor-data';

const GRID_HEIGHT = 360;
const PAGE_SIZE = 100;
const FROZEN_COLUMNS = 1;

function Sparkline({ history }: { history: number[] }) {
  return (
    <svg width={SPARKLINE_WIDTH} height={SPARKLINE_HEIGHT} viewBox={`0 0 ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT}`} className="text-primary">
      {sparklineBars(history).map((bar) => (
        <rect key={bar.x} x={bar.x} y={bar.y} width={SPARKLINE_BAR_WIDTH} height={bar.height} rx={1} fill="currentColor" />
      ))}
    </svg>
  );
}

function ActivityBadge({ activity }: { activity: SensorRow['activity'] }) {
  const isActive = activity === 'Active';
  return (
    <Badge variant="ghost" intent={isActive ? 'success' : 'warning'}>
      {isActive ? <CircleCheck /> : <CircleSlash />}
      {activity}
    </Badge>
  );
}

export function DataGridSensors() {
  const store = useMemo(() => createCellStore<SensorRow>(), []);
  const [sorting, setSorting] = useState<SortDirectionState>([]);
  useSensorLiveUpdates(store);

  const columns = useMemo<DataGridColumn<SensorRow>[]>(
    () => [
      { id: 'machineId', header: 'Machine', width: 130, sortable: true },
      {
        id: 'history',
        header: 'Timeline',
        width: 140,
        renderCell: (value) => <Sparkline history={value as number[]} />,
      },
      { id: 'outputKw', header: 'Output kW', align: 'right', width: 110 },
      {
        id: 'activity',
        header: 'Activity',
        width: 120,
        renderCell: (value) => <ActivityBadge activity={value as SensorRow['activity']} />,
      },
      {
        id: 'actuator',
        header: 'Actuator',
        width: 150,
        renderCell: (value, rowId, cellStore) => (
          <Button
            size="sm"
            variant="outline"
            intent={value === 'Activated' ? 'primary' : 'none'}
            onClick={() => cellStore.setCell(rowId, 'actuator', toggleActuator(value as SensorActuator))}
          >
            <Power />
            {String(value)}
          </Button>
        ),
      },
    ],
    [],
  );

  const fetchPage = useCallback(
    async (pageIndex: number, pageSize: number, signal: AbortSignal) => {
      await new Promise((resolve) => setTimeout(resolve, SENSOR_FETCH_DELAY_MS));
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      return generateSensorRows({ pageIndex, pageSize, descending: isDescending(sorting) });
    },
    [sorting],
  );

  return (
    <DataGrid
      ariaLabel="Sensor and actuator telemetry"
      totalCount={SENSOR_TOTAL_ROWS}
      pageSize={PAGE_SIZE}
      height={GRID_HEIGHT}
      columns={columns}
      store={store}
      fetchPage={fetchPage}
      onSortingChange={setSorting}
      numFrozenColumns={FROZEN_COLUMNS}
    />
  );
}
