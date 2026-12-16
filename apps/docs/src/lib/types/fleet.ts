import type { CanvasGridStore } from '@splitscale/ferrite-grid';

export type DroneState = 'En Route' | 'Hovering' | 'Charging' | 'RTB' | 'Grounded';
export type CargoPortState = 'Open' | 'Loading' | 'Busy' | 'Closed';
export type DroneColumnId =
  | 'drone'
  | 'speed'
  | 'altitude'
  | 'x'
  | 'y'
  | 'z'
  | 'actuation'
  | 'battery'
  | 'payload'
  | 'corridor'
  | 'state'
  | 'actions';
export type StationColumnId = 'station' | 'chargers' | 'cargo' | 'draw';
export type StateFilter = 'all' | DroneState;
export type HudKey =
  | 'rows'
  | 'hydrated'
  | 'fps'
  | 'p95'
  | 'draw'
  | 'updates'
  | 'painted'
  | 'mutations'
  | 'renders';

export interface DroneRow {
  readonly rowId: number;
  readonly name: string;
  readonly airframe: string;
  readonly corridor: string;
  readonly searchText: string;
  speeds: number[];
  altitudes: number[];
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  heading: number;
  climb: number;
  actuation: number;
  battery: number;
  payload: number;
  payloadDelta: number;
  state: DroneState;
}

export interface StationRow {
  readonly rowId: number;
  readonly name: string;
  chargersUsed: number;
  readonly chargersTotal: number;
  cargo: CargoPortState;
  drawKw: number;
  drawDelta: number;
}

export interface StreamState {
  paused: boolean;
  rate: number;
  budget: number;
  lastNow: number;
  spikeFrames: number;
  stationLastTick: number;
}

export interface FleetFilterInput {
  readonly query: string;
  readonly state: StateFilter;
}

export interface HudChipSpec {
  readonly key: HudKey;
  readonly label: string;
  readonly title: string;
  readonly widthClass: string;
}

export type DroneStore = CanvasGridStore<DroneRow>;
export type StationStore = CanvasGridStore<StationRow>;
