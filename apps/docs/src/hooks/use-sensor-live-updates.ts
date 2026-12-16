import { useEffect } from 'react';
import type { CellStore } from '@splitscale/ferrite-grid';
import {
  SENSOR_LIVE_INTERVAL_MS,
  SENSOR_LIVE_ROWS_PER_TICK,
  nextHistory,
  randomLiveRowId,
  randomOutputKw,
  type SensorRow,
} from '@/lib/helpers/sensor-data';

function applyReading(store: CellStore<SensorRow>) {
  const rowId = randomLiveRowId();
  const history = store.getCell(rowId, 'history');
  if (!history?.length) return;
  const reading = randomOutputKw();
  store.setCell(rowId, 'history', nextHistory(history, reading));
  store.setCell(rowId, 'outputKw', reading);
}

export function useSensorLiveUpdates(store: CellStore<SensorRow>) {
  useEffect(() => {
    const timer = setInterval(() => {
      Array.from({ length: SENSOR_LIVE_ROWS_PER_TICK }, () => applyReading(store));
    }, SENSOR_LIVE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [store]);
}
