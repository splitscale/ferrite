import type { MapCoordinates, MapRampStop } from "@splitscale/ferrite-map";
import type { CongestionZone, Shipment, Vessel } from "@/lib/types/maritime-disruption";

const EAST_LEG: MapCoordinates[] = [
  [103.85, 1.2], [103.4, 1.16], [102.3, 1.88], [101.1, 2.75], [100.3, 3.6], [98.0, 5.6], [95.2, 6.15], [80.6, 5.6],
];

const ATLANTIC_LEG: MapCoordinates[] = [
  [-9.9, 38.6], [-10.2, 43.4], [-6.0, 48.7], [-2.6, 49.95], [0.4, 50.4], [1.45, 51.0], [2.4, 51.55], [3.7, 52.0],
];

export const SHIPPING_ROUTES = {
  suez: {
    label: "Suez Canal",
    path: [
      ...EAST_LEG,
      [73.0, 7.8], [54.0, 13.7], [51.0, 12.9], [45.0, 12.2], [43.3, 12.65], [42.95, 13.9], [42.0, 15.6], [40.3, 17.6], [38.0, 21.2],
      [35.8, 25.0], [34.2, 27.3], [33.1, 28.7], [32.62, 29.4], [32.55, 29.85], [32.35, 30.6], [32.35, 31.5], [28.0, 33.4], [19.0, 35.6],
      [14.6, 36.4], [11.3, 37.4], [9.7, 37.8], [4.0, 37.6], [-2.2, 36.3], [-5.5, 35.95], [-9.3, 36.6],
      ...ATLANTIC_LEG,
    ] as MapCoordinates[],
  },
  cape: {
    label: "Cape of Good Hope",
    path: [
      ...EAST_LEG,
      [62.0, -12.0], [49.0, -27.5], [33.0, -33.5], [26.5, -35.0], [20.0, -35.6], [17.3, -34.0], [-11.0, 2.0], [-18.6, 11.0],
      [-18.7, 20.0], [-19.2, 28.5], [-12.5, 36.5],
      ...ATLANTIC_LEG,
    ] as MapCoordinates[],
  },
} as const;

export const CAPE_TURN: MapCoordinates = [80.6, 5.6];

export const SUEZ_ENTRY: MapCoordinates = [32.55, 29.85];

export const SUEZ_WAIT_DAYS = 14;

export const PORT_WAIT_DAYS = 2;

export const INLAND_DAYS = 2;

export const AIR_FREIGHT_DAYS = 5;

export const REROUTE_COST_PER_CONTAINER = 1850;

export const APPROVAL_LIMIT = 250_000;

export const VOYAGE_DAYS = { start: 0, end: 50, step: 0.5 };

export const CONGESTION_ZONES: CongestionZone[] = [
  { id: "suez", name: "Suez anchorage", center: [32.55, 29.5], radiusKm: 55, waitDays: SUEZ_WAIT_DAYS, vesselsWaiting: 74 },
  { id: "rotterdam", name: "Maasvlakte approach", center: [3.4, 52.05], radiusKm: 45, waitDays: PORT_WAIT_DAYS, vesselsWaiting: 11 },
  { id: "klang", name: "Port Klang", center: [101.1, 2.9], radiusKm: 45, waitDays: 1.2, vesselsWaiting: 9 },
  { id: "algeciras", name: "Algeciras", center: [-5.35, 36.0], radiusKm: 40, waitDays: 0.6, vesselsWaiting: 4 },
];

export const SPEED_RAMP: MapRampStop[] = [
  [0, "var(--frte-intent-danger)"],
  [10, "var(--frte-intent-warning)"],
  [18, "var(--frte-intent-primary)"],
];

export const VESSELS: Vessel[] = [
  { id: "V1", name: "Halden Meridian", capacityTeu: 14_200, draughtM: 14.8, speedKn: 16.5, sailedNm: 620, plannedArrivalDay: 21 },
  { id: "V2", name: "Corvina Strait", capacityTeu: 9_400, draughtM: 13.6, speedKn: 15.2, sailedNm: 2380, plannedArrivalDay: 18 },
  { id: "V3", name: "Ostrava Bay", capacityTeu: 18_300, draughtM: 15.4, speedKn: 17.1, sailedNm: 4100, plannedArrivalDay: 12 },
  { id: "V4", name: "Lumen Pacific", capacityTeu: 11_800, draughtM: 14.1, speedKn: 16.0, sailedNm: 6250, plannedArrivalDay: 7 },
];

export const SHIPMENTS: Shipment[] = [
  {
    id: "PO-48213", part: "Servo drives", vesselId: "V1", containers: 6, units: 4200, onHandUnits: 3900, dailyDemandUnits: 150,
    stockoutCostPerDay: 38_000, airFreightCost: 186_000, supplier: "Batam Motion",
    alternate: { supplier: "Katowice Drives", stockUnits: 4600, leadDays: 9, extraCost: 92_000 },
  },
  {
    id: "PO-48227", part: "Cable harness", vesselId: "V1", containers: 11, units: 22_000, onHandUnits: 22_100, dailyDemandUnits: 640,
    stockoutCostPerDay: 12_500, airFreightCost: 310_000, supplier: "Johor Wiring",
    alternate: { supplier: "Timis Cable", stockUnits: 9000, leadDays: 12, extraCost: 41_000 },
  },
  {
    id: "PO-48190", part: "Power modules", vesselId: "V2", containers: 4, units: 9600, onHandUnits: 6300, dailyDemandUnits: 300,
    stockoutCostPerDay: 54_000, airFreightCost: 142_000, supplier: "Penang Semicon",
    alternate: { supplier: "Graz Power", stockUnits: 3100, leadDays: 7, extraCost: 118_000 },
  },
  {
    id: "PO-48175", part: "Castings", vesselId: "V3", containers: 18, units: 5400, onHandUnits: 4100, dailyDemandUnits: 190,
    stockoutCostPerDay: 21_000, airFreightCost: 468_000, supplier: "Chennai Foundry",
    alternate: { supplier: "Brno Cast", stockUnits: 6000, leadDays: 15, extraCost: 64_000 },
  },
  {
    id: "PO-48102", part: "Seals", vesselId: "V4", containers: 3, units: 64_000, onHandUnits: 51_000, dailyDemandUnits: 1700,
    stockoutCostPerDay: 9500, airFreightCost: 58_000, supplier: "Colombo Polymers",
    alternate: { supplier: "Porto Seals", stockUnits: 70_000, leadDays: 10, extraCost: 22_000 },
  },
];
