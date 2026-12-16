"use client";

import { useMemo } from 'react';
import { DataGrid, createCellStore, type DataGridColumn } from '@splitscale/ferrite-grid';
import {
  EXAMPLE_PAGE_SIZE,
  EXAMPLE_TOTAL_ROWS,
  fetchSensorPage,
  type SensorRow,
} from '@/lib/helpers/sensor-data';

const FROZEN_COLUMNS = 1;
const MIN_COLUMN_WIDTH = 80;

const COLUMNS: DataGridColumn<SensorRow>[] = [
  { id: 'machineId', header: 'Machine', width: 140 },
  { id: 'outputKw', header: 'Output kW', align: 'right', width: 220 },
  { id: 'activity', header: 'Activity', width: 220 },
  { id: 'actuator', header: 'Actuator', width: 260 },
];

export function DataGridFrozen() {
  const store = useMemo(() => createCellStore<SensorRow>(), []);

  return (
    <DataGrid
      ariaLabel="Frozen and resizable columns"
      totalCount={EXAMPLE_TOTAL_ROWS}
      pageSize={EXAMPLE_PAGE_SIZE}
      height={220}
      columns={COLUMNS}
      store={store}
      fetchPage={fetchSensorPage}
      numFrozenColumns={FROZEN_COLUMNS}
      enableColumnResizing
      minColumnWidth={MIN_COLUMN_WIDTH}
    />
  );
}
