"use client";

import { useMemo, useState } from 'react';
import { DataGrid, createCellStore, type DataGridColumn, type SelectionRegion } from '@splitscale/ferrite-grid';
import {
  EXAMPLE_PAGE_SIZE,
  EXAMPLE_TOTAL_ROWS,
  describeRegions,
  fetchSensorPage,
  type SensorRow,
} from '@/lib/helpers/sensor-data';

const COLUMNS: DataGridColumn<SensorRow>[] = [
  { id: 'machineId', header: 'Machine', width: 130 },
  { id: 'outputKw', header: 'Output kW', align: 'right', width: 110 },
  { id: 'activity', header: 'Activity', width: 110 },
  { id: 'actuator', header: 'Actuator', width: 140 },
];

export function DataGridSelection() {
  const store = useMemo(() => createCellStore<SensorRow>(), []);
  const [regions, setRegions] = useState<SelectionRegion[]>([]);

  return (
    <div className="flex w-full flex-col gap-2">
      <DataGrid
        ariaLabel="Selectable sensor readings"
        totalCount={EXAMPLE_TOTAL_ROWS}
        pageSize={EXAMPLE_PAGE_SIZE}
        height={220}
        columns={COLUMNS}
        store={store}
        fetchPage={fetchSensorPage}
        onSelection={setRegions}
      />
      <p className="text-body-sm text-fg-muted">{describeRegions(regions)}</p>
    </div>
  );
}
