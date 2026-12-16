"use client";

import { useCallback, useMemo } from 'react';
import { DataGrid, createCellStore, type DataGridColumn } from '@splitscale/ferrite-grid';
import {
  EXAMPLE_PAGE_SIZE,
  EXAMPLE_TOTAL_ROWS,
  fetchSensorPage,
  parseOutputKw,
  type SensorRow,
} from '@/lib/helpers/sensor-data';

const COLUMNS: DataGridColumn<SensorRow>[] = [
  { id: 'machineId', header: 'Machine', width: 130 },
  { id: 'outputKw', header: 'Output kW', align: 'right', width: 120, editable: true },
  { id: 'activity', header: 'Activity', width: 110 },
];

export function DataGridEditable() {
  const store = useMemo(() => createCellStore<SensorRow>(), []);

  const handleCellEdit = useCallback(
    (rowId: string, columnId: string, nextValue: string) => {
      const outputKw = parseOutputKw(nextValue);
      if (columnId === 'outputKw' && outputKw !== undefined) store.setCell(rowId, 'outputKw', outputKw);
    },
    [store],
  );

  return (
    <DataGrid
      ariaLabel="Editable output readings"
      totalCount={EXAMPLE_TOTAL_ROWS}
      pageSize={EXAMPLE_PAGE_SIZE}
      height={220}
      columns={COLUMNS}
      store={store}
      fetchPage={fetchSensorPage}
      onCellEdit={handleCellEdit}
    />
  );
}
