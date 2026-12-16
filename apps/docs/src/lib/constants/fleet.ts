import type { CargoPortState, DroneState, HudChipSpec, StateFilter } from '@/lib/types/fleet';

export const DRONE_TOTAL = 500_000;
export const STATION_TOTAL = 500;
export const SPEED_SAMPLES = 14;
export const ALTITUDE_SAMPLES = 24;
export const SPEED_MAX = 100;
export const ALTITUDE_MAX = 120;
export const ALTITUDE_MIN_SPAN = 12;
export const WORLD_HALF_EXTENT = 8000;
export const MAX_SPEED_MPS = 22;
export const STEP_SECONDS = 0.4;
export const MAX_TURN_RAD = 0.45;
export const CLIMB_JITTER = 5;
export const MAX_CLIMB = 12;
export const WALK_STEP = 30;
export const SPIKE_CHANCE = 0.12;
export const DROPOUT_CHANCE = 0.1;
export const SPIKE_FLOOR = 82;
export const DROPOUT_CEILING = 8;
export const AXIS_TOUCH_CHANCE = 0.65;
export const ACTUATION_CHANCE = 0.25;
export const ACTUATION_STEP = 7;
export const BATTERY_CHANCE = 0.12;
export const BATTERY_DRAIN = 0.05;
export const CHARGE_RATE = 0.15;
export const BATTERY_DANGER = 22;
export const BATTERY_WARNING = 45;
export const SPIKE_FRAMES = 24;
export const SURGE_FLOOR = 88;
export const MAX_FRAME_GAP_MS = 100;
export const DEFAULT_RATE = 600;
export const MIN_RATE = 60;
export const MAX_RATE = 2400;
export const RATE_STEP = 60;
export const BULK_ROWS = 10_000;
export const BULK_LABEL = '10k';
export const COPY_ID_CAP = 10_000;
export const FILTER_SCAN_LIMIT = 100_000;
export const HUD_INTERVAL_MS = 250;
export const MS_PER_SECOND = 1000;
export const DRONE_GRID_HEIGHT = 420;
export const STATION_GRID_HEIGHT = 200;
export const FILL_HEIGHT = '100%';
export const STATION_TICK_MS = 200;
export const STATION_ROWS_PER_TICK = 6;
export const STATION_CHARGER_CHANCE = 0.3;
export const STATION_CARGO_CHANCE = 0.08;
export const STATION_DRAW_STEP = 6;
export const KW_PER_CHARGER = 7.4;
export const ACTIONS_COLUMN_ID = 'actions';
export const CONTEXT_MENU_EVENT = 'contextmenu';
export const ID_DIGITS = 6;
export const STATION_ID_DIGITS = 3;
export const SEED_MULTIPLIER = 2654435761;
export const SEED_STATION_OFFSET = 7919;

export const AIRFRAMES = ['ALBATROSS', 'VTOL-X', 'SWIFT-6', 'RELAY-Q', 'MULE-HV'] as const;
export const HEAVY_AIRFRAME = 'MULE-HV';
export const CORRIDORS = [
  'ARIAKE → SHINAGAWA',
  'MANILA → CEBU',
  'OSAKA → KYOTO',
  'NARITA → TOKYO',
  'DAVAO → CDO',
] as const;
export const DRONE_STATES: readonly DroneState[] = ['En Route', 'Hovering', 'Charging', 'RTB', 'Grounded'];
export const STATE_WEIGHTS: ReadonlyArray<readonly [DroneState, number]> = [
  ['En Route', 0.55],
  ['Hovering', 0.15],
  ['Charging', 0.1],
  ['RTB', 0.12],
  ['Grounded', 0.08],
];
export const MOVING_STATES: ReadonlySet<DroneState> = new Set<DroneState>(['En Route', 'Hovering', 'RTB']);
export const HOVER_SPEED_FACTOR = 0.2;
export const CARGO_STATES: readonly CargoPortState[] = ['Open', 'Loading', 'Busy', 'Closed'];
export const STATE_FILTER_OPTIONS: ReadonlyArray<{ readonly value: StateFilter; readonly label: string }> = [
  { value: 'all', label: 'All states' },
  ...DRONE_STATES.map((state) => ({ value: state, label: state })),
];

export const HUD_CHIPS: readonly HudChipSpec[] = [
  { key: 'rows', label: 'Rows', title: 'Rows that match the filter, out of all drones in the fleet.', widthClass: 'w-[10.5rem]' },
  { key: 'hydrated', label: 'Hydrated', title: 'Drone rows that have been created so far; the rest are built lazily when they scroll into view.', widthClass: 'w-[8.5rem]' },
  { key: 'fps', label: 'FPS', title: 'Frames per second drawn by the drone grid.', widthClass: 'w-[5.5rem]' },
  { key: 'p95', label: 'p95 frame', title: 'The frame time that 95 percent of recent frames stayed under.', widthClass: 'w-[8.5rem]' },
  { key: 'draw', label: 'Draw', title: 'Milliseconds the last frame spent painting canvas cells.', widthClass: 'w-[7rem]' },
  { key: 'updates', label: 'Updates/s', title: 'Live row updates per second, counted across both grids. Each one changes several cells.', widthClass: 'w-[11rem]' },
  { key: 'painted', label: 'Painted/s', title: 'Cells painted to canvas per second across both grids.', widthClass: 'w-[9.5rem]' },
  { key: 'mutations', label: 'DOM mutations/s', title: 'DOM changes per second inside the two grids. It stays at 0 while streaming because the grids draw on canvas.', widthClass: 'w-[9.5rem]' },
  { key: 'renders', label: 'React renders', title: 'Times React has rendered the drone grid host; it stays constant while data streams.', widthClass: 'w-[9rem]' },
];
