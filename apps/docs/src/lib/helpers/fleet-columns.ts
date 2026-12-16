import {
  paintArea,
  paintBadge,
  paintBars,
  paintDelta,
  paintIconButton,
  paintProgress,
  paintStatusText,
  paintText,
  type CanvasGridColumn,
  type CanvasGridIntent,
} from '@splitscale/ferrite-grid';
import {
  ACTIONS_COLUMN_ID,
  BATTERY_DANGER,
  BATTERY_WARNING,
  SPEED_MAX,
} from '@/lib/constants/fleet';
import { altitudeScale } from '@/lib/helpers/fleet-data';
import type { CargoPortState, DroneRow, DroneState, StationRow } from '@/lib/types/fleet';

const FULL = 100;
const ACTIONS_GLYPH = '⋯';
const SPEED_HOT = 85;
const SPEED_COLD = 10;
const CHARGER_BUSY_RATIO = 0.9;

const STATE_INTENT: Readonly<Record<DroneState, CanvasGridIntent>> = {
  'En Route': 'success',
  Hovering: 'primary',
  Charging: 'warning',
  RTB: 'warning',
  Grounded: 'muted',
};

const CARGO_INTENT: Readonly<Record<CargoPortState, CanvasGridIntent>> = {
  Open: 'success',
  Loading: 'primary',
  Busy: 'warning',
  Closed: 'muted',
};

function speedIntent(speeds: readonly number[]): CanvasGridIntent {
  const last = speeds[speeds.length - 1];
  if (last > SPEED_HOT) return 'warning';
  return last < SPEED_COLD ? 'danger' : 'primary';
}

function batteryIntent(battery: number): CanvasGridIntent {
  if (battery < BATTERY_DANGER) return 'danger';
  return battery < BATTERY_WARNING ? 'warning' : 'success';
}

function chargerIntent(row: StationRow): CanvasGridIntent {
  return row.chargersUsed / row.chargersTotal >= CHARGER_BUSY_RATIO ? 'warning' : 'primary';
}

function metres(value: number): string {
  return `${value.toFixed(1)} m`;
}

export const DRONE_COLUMNS: readonly CanvasGridColumn<DroneRow>[] = [
  {
    id: 'drone',
    header: 'Drone',
    width: 150,
    paint: (c) => paintStatusText(c, { text: c.row.name, secondary: c.row.airframe, intent: STATE_INTENT[c.row.state] }),
    getText: (row) => `${row.name} ${row.airframe}`,
  },
  {
    id: 'speed',
    header: 'Speed',
    width: 130,
    paint: (c) => paintBars(c, { values: c.row.speeds, min: 0, max: SPEED_MAX, intent: speedIntent(c.row.speeds) }),
    getText: (row) => String(Math.round(row.speeds[row.speeds.length - 1])),
  },
  {
    id: 'altitude',
    header: 'Altitude',
    width: 120,
    paint: (c) => paintArea(c, { values: c.row.altitudes, ...altitudeScale(c.row.altitudes), intent: 'primary' }),
    getText: (row) => metres(row.z),
  },
  {
    id: 'x',
    header: 'X',
    width: 96,
    align: 'right',
    paint: (c) => paintDelta(c, { value: c.row.x, delta: c.row.dx, unit: 'm', digits: 1 }),
    getText: (row) => metres(row.x),
  },
  {
    id: 'y',
    header: 'Y',
    width: 96,
    align: 'right',
    paint: (c) => paintDelta(c, { value: c.row.y, delta: c.row.dy, unit: 'm', digits: 1 }),
    getText: (row) => metres(row.y),
  },
  {
    id: 'z',
    header: 'Z',
    width: 88,
    align: 'right',
    paint: (c) => paintDelta(c, { value: c.row.z, delta: c.row.dz, unit: 'm', digits: 1 }),
    getText: (row) => metres(row.z),
  },
  {
    id: 'actuation',
    header: 'Actuation',
    width: 110,
    paint: (c) =>
      paintProgress(c, { value: c.row.actuation, max: FULL, intent: 'primary', label: `${Math.round(c.row.actuation)}%` }),
    getText: (row) => `${Math.round(row.actuation)}%`,
  },
  {
    id: 'battery',
    header: 'Battery',
    width: 110,
    paint: (c) =>
      paintProgress(c, { value: c.row.battery, max: FULL, intent: batteryIntent(c.row.battery), label: `${Math.round(c.row.battery)}%` }),
    getText: (row) => `${Math.round(row.battery)}%`,
  },
  {
    id: 'payload',
    header: 'Payload',
    width: 96,
    align: 'right',
    paint: (c) => paintDelta(c, { value: c.row.payload, delta: c.row.payloadDelta, unit: 'kg', digits: 1 }),
    getText: (row) => `${row.payload.toFixed(1)} kg`,
  },
  {
    id: 'corridor',
    header: 'Corridor',
    width: 160,
    paint: (c) => paintText(c, { text: c.row.corridor, muted: true }),
    getText: (row) => row.corridor,
  },
  {
    id: 'state',
    header: 'State',
    width: 110,
    paint: (c) => paintBadge(c, { label: c.row.state, intent: STATE_INTENT[c.row.state] }),
    getText: (row) => row.state,
  },
  {
    id: ACTIONS_COLUMN_ID,
    header: '',
    width: 44,
    paint: (c) => paintIconButton(c, { glyph: ACTIONS_GLYPH }),
  },
];

export const STATION_COLUMNS: readonly CanvasGridColumn<StationRow>[] = [
  {
    id: 'station',
    header: 'Base station',
    width: 150,
    paint: (c) => paintText(c, { text: c.row.name, mono: true }),
    getText: (row) => row.name,
  },
  {
    id: 'chargers',
    header: 'Chargers',
    width: 120,
    paint: (c) =>
      paintProgress(c, {
        value: c.row.chargersUsed,
        max: c.row.chargersTotal,
        intent: chargerIntent(c.row),
        label: `${c.row.chargersUsed}/${c.row.chargersTotal}`,
      }),
    getText: (row) => `${row.chargersUsed}/${row.chargersTotal}`,
  },
  {
    id: 'cargo',
    header: 'Cargo port',
    width: 100,
    paint: (c) => paintBadge(c, { label: c.row.cargo, intent: CARGO_INTENT[c.row.cargo] }),
    getText: (row) => row.cargo,
  },
  {
    id: 'draw',
    header: 'Draw kW',
    width: 100,
    align: 'right',
    paint: (c) => paintDelta(c, { value: c.row.drawKw, delta: c.row.drawDelta, unit: 'kW', digits: 1 }),
    getText: (row) => `${row.drawKw.toFixed(1)} kW`,
  },
];

export function findDroneColumn(columnId: string): CanvasGridColumn<DroneRow> | undefined {
  return DRONE_COLUMNS.find((column) => column.id === columnId);
}
