import { getOffset, type MapCoordinates } from "@splitscale/ferrite-map";
import type { HaulTruck, Shovel, TruckState } from "@/lib/types/mine-dispatch";

const PIT_CENTER: MapCoordinates = [119.65, -23.36];

const at = (eastKm: number, northKm: number) => getOffset({ from: PIT_CENTER, eastKm, northKm });

const path = (offsets: readonly (readonly [number, number])[]) => offsets.map(([eastKm, northKm]) => at(eastKm, northKm));

const RAMP_AND_HAUL_ROAD = [
  [-0.55, 0.12], [-0.2, 0.22], [0.25, 0.24], [0.62, 0.14], [0.86, 0.22], [1.02, 0.48], [1.35, 0.72], [1.8, 0.9],
] as const;

export const MINE_VIEW = { center: at(0.35, 0.2), zoom: 14 };

export const SHIFT_MINUTES = { start: 0, end: 60, step: 0.5 };

export const SHIFT_CLOCK_START = { hour: 13, minute: 10 };

export const CRUSHER = { name: "Primary crusher", capacityTonnesPerHour: 5200, longitude: at(1.8, 0.9)[0], latitude: at(1.8, 0.9)[1] };

export const PIT_BENCHES = [1, 0.8, 0.6, 0.4].map((scale, index) => ({
  id: `bench-${index + 1}`,
  scaleKm: { east: 1 * scale, north: 0.42 * scale },
}));

export const PIT_CENTER_POINT = PIT_CENTER;

export const WASTE_DUMP = path([[-2.0, 0.55], [-1.5, 0.45], [-1.25, 0.8], [-1.45, 1.15], [-1.95, 1.1]]);

export const SHOVELS: Shovel[] = [
  {
    id: "SH-01", name: "Shovel 1", longitude: at(-0.62, 0.08)[0], latitude: at(-0.62, 0.08)[1],
    road: path([[-0.62, 0.08], ...RAMP_AND_HAUL_ROAD]),
  },
  {
    id: "SH-02", name: "Shovel 2", longitude: at(0.1, -0.22)[0], latitude: at(0.1, -0.22)[1],
    road: path([[0.1, -0.22], [-0.2, -0.12], [-0.42, 0.0], ...RAMP_AND_HAUL_ROAD]),
  },
];

export const BLAST = {
  id: "BL-0417",
  center: at(-0.36, -0.34),
  fireMinute: 40,
  clearFromMinute: 30,
  allClearMinute: 50,
  driveMinutes: 6,
  standOffRatio: 0.62,
  equipmentRadiusKm: 0.3,
  personnelRadiusKm: 0.42,
};

export const HAUL = {
  payloadTonnes: 227,
  spotMinutes: 0.7,
  loadMinutes: 2.9,
  dumpMinutes: 1.2,
  loadedKmh: 19,
  emptyKmh: 33,
};

export const FUEL_LITERS_PER_MINUTE = { loaded: 5.1, empty: 2, idle: 0.7 };

export const KG_CO2_PER_LITER = 2.69;

export const MAX_MATCH_FACTOR = 1.05;

export const TRUCKS: HaulTruck[] = [
  ...["HT-401", "HT-402", "HT-403", "HT-404", "HT-405", "HT-406", "HT-407", "HT-408"].map((id): HaulTruck => ({ id, shovelId: "SH-01" })),
  ...["HT-409", "HT-410", "HT-411"].map((id): HaulTruck => ({ id, shovelId: "SH-02" })),
];

export const TRUCK_STATE_INTENT = {
  Hauling: "primary",
  Returning: "none",
  Loading: "success",
  Dumping: "success",
  Queuing: "danger",
  "Standing off": "warning",
} as const satisfies Record<TruckState, string>;
