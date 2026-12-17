import type { MapCoordinates, MapPosition } from "@splitscale/ferrite-map";
import type { SHIPPING_ROUTES } from "@/lib/constants/maritime-disruption";

export type RouteName = keyof typeof SHIPPING_ROUTES;

export type Vessel = {
  id: string;
  name: string;
  capacityTeu: number;
  draughtM: number;
  speedKn: number;
  sailedNm: number;
  plannedArrivalDay: number;
};

export type Shipment = {
  id: string;
  part: string;
  vesselId: string;
  containers: number;
  units: number;
  onHandUnits: number;
  dailyDemandUnits: number;
  stockoutCostPerDay: number;
  airFreightCost: number;
  supplier: string;
  alternate: { supplier: string; stockUnits: number; leadDays: number; extraCost: number };
};

export type CongestionZone = {
  id: string;
  name: string;
  center: MapCoordinates;
  radiusKm: number;
  waitDays: number;
  vesselsWaiting: number;
};

export type RecoveryId = "keep" | "reroute" | "air" | "swap";

export type Recovery = {
  id: RecoveryId;
  label: string;
  arrivalDay: number;
  gapDays: number;
  recoveryCost: number;
  totalCost: number;
  blocker: string | null;
};

export type VesselState = MapPosition & { speedKn: number; status: "Under way using engine" | "At anchor" | "Moored" };

export type MaritimeLayer = "vessels" | "tracks" | "congestion";

export type AssessedShipment = Shipment & {
  vessel: Vessel;
  route: RouteName;
  stockoutDay: number;
  recoveries: Recovery[];
  current: Recovery;
  isRecovered: boolean;
};
