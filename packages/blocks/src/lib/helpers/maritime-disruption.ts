import { getCircle, getDistanceKm, getLengthKm, type MapCoordinates, type MapTrackPoint } from "@splitscale/ferrite-map";
import {
  AIR_FREIGHT_DAYS,
  APPROVAL_LIMIT,
  CAPE_TURN,
  CONGESTION_ZONES,
  INLAND_DAYS,
  PORT_WAIT_DAYS,
  REROUTE_COST_PER_CONTAINER,
  SHIPMENTS,
  SHIPPING_ROUTES,
  SUEZ_ENTRY,
  SUEZ_WAIT_DAYS,
  VESSELS,
  VOYAGE_DAYS,
} from "@/lib/constants/maritime-disruption";
import type { AssessedShipment, Recovery, RecoveryId, RouteName, Shipment, Vessel, VesselState } from "@/lib/types/maritime-disruption";

const KM_PER_NM = 1.852;
const HOURS_PER_DAY = 24;
const LONG_WAIT_DAYS = 5;
const SHORT_WAIT_DAYS = 2;

function getPathNm(path: readonly MapCoordinates[]): number {
  return getLengthKm(path) / KM_PER_NM;
}

function getNmTo({ route, stop }: { route: RouteName; stop: MapCoordinates }): number {
  const path = SHIPPING_ROUTES[route].path;
  const index = path.findIndex(([longitude, latitude]) => longitude === stop[0] && latitude === stop[1]);
  return getPathNm(path.slice(0, index + 1));
}

export const ROUTE_NM: Readonly<Record<RouteName, number>> = {
  suez: getPathNm(SHIPPING_ROUTES.suez.path),
  cape: getPathNm(SHIPPING_ROUTES.cape.path),
};

const CAPE_TURN_NM = getNmTo({ route: "suez", stop: CAPE_TURN });
const SUEZ_ENTRY_NM = getNmTo({ route: "suez", stop: SUEZ_ENTRY });

export const ZONE_SHAPES = CONGESTION_ZONES.map(({ center, radiusKm, ...zone }) => ({
  ...zone,
  coordinates: getCircle({ center, radiusKm }),
}));

export function canTakeCape(vessel: Vessel): boolean {
  return vessel.sailedNm <= CAPE_TURN_NM;
}

function isHeldAtSuez({ vessel, route }: { vessel: Vessel; route: RouteName }): boolean {
  return route === "suez" && vessel.sailedNm < SUEZ_ENTRY_NM;
}

export function getArrivalDay({ vessel, route }: { vessel: Vessel; route: RouteName }): number {
  const sailingDays = (ROUTE_NM[route] - vessel.sailedNm) / (vessel.speedKn * HOURS_PER_DAY);
  return sailingDays + PORT_WAIT_DAYS + (isHeldAtSuez({ vessel, route }) ? SUEZ_WAIT_DAYS : 0);
}

export function getPointAtNm({ path, distanceNm }: { path: readonly MapCoordinates[]; distanceNm: number }): MapCoordinates {
  const first = path[0] ?? CAPE_TURN;
  let remainingKm = distanceNm * KM_PER_NM;
  for (const [index, point] of path.slice(1).entries()) {
    const from = path[index] ?? point;
    const lengthKm = getDistanceKm(from, point);
    if (remainingKm <= lengthKm) {
      const ratio = lengthKm === 0 ? 0 : remainingKm / lengthKm;
      return [from[0] + (point[0] - from[0]) * ratio, from[1] + (point[1] - from[1]) * ratio];
    }
    remainingKm -= lengthKm;
  }
  return path.at(-1) ?? first;
}

export function getVesselState({ vessel, route, day }: { vessel: Vessel; route: RouteName; day: number }): VesselState {
  const nmPerDay = vessel.speedKn * HOURS_PER_DAY;
  const holdStart = isHeldAtSuez({ vessel, route }) ? (SUEZ_ENTRY_NM - vessel.sailedNm) / nmPerDay : Infinity;
  const heldDays = Math.min(SUEZ_WAIT_DAYS, Math.max(0, day - holdStart));
  const distanceNm = Math.min(ROUTE_NM[route], vessel.sailedNm + (day - heldDays) * nmPerDay);
  const [longitude, latitude] = getPointAtNm({ path: SHIPPING_ROUTES[route].path, distanceNm });
  const isArrived = distanceNm >= ROUTE_NM[route];
  const isBerthed = day >= getArrivalDay({ vessel, route });
  const isHeld = heldDays > 0 && heldDays < SUEZ_WAIT_DAYS;
  const status = isBerthed ? "Moored" : isArrived || isHeld ? "At anchor" : "Under way using engine";
  return { longitude, latitude, status, speedKn: status === "Under way using engine" ? vessel.speedKn : 0 };
}

export function getVoyage({ vessel, route }: { vessel: Vessel; route: RouteName }): MapTrackPoint[] {
  return Array.from({ length: (VOYAGE_DAYS.end - VOYAGE_DAYS.start) / VOYAGE_DAYS.step + 1 }, (_, index) => {
    const time = VOYAGE_DAYS.start + index * VOYAGE_DAYS.step;
    const { longitude, latitude, speedKn } = getVesselState({ vessel, route, day: time });
    return { longitude, latitude, value: speedKn, time };
  });
}

export function getRemainingPath({ vessel, route }: { vessel: Vessel; route: RouteName }): MapCoordinates[] {
  const { path } = SHIPPING_ROUTES[route];
  const ahead = path.filter((_, index) => getPathNm(path.slice(0, index + 1)) > vessel.sailedNm);
  return [getPointAtNm({ path, distanceNm: vessel.sailedNm }), ...ahead];
}

export function getStockoutDay({ onHandUnits, dailyDemandUnits }: Shipment): number {
  return onHandUnits / dailyDemandUnits;
}

export function getRecoveries({ shipment, vessel, route }: { shipment: Shipment; vessel: Vessel; route: RouteName }): Recovery[] {
  const { alternate, units, containers, airFreightCost } = shipment;
  const price = ({ arrivalDay, recoveryCost, ...option }: Omit<Recovery, "gapDays" | "totalCost">): Recovery => {
    const gapDays = Math.max(0, arrivalDay - getStockoutDay(shipment));
    return { ...option, arrivalDay, recoveryCost, gapDays, totalCost: recoveryCost + gapDays * shipment.stockoutCostPerDay };
  };
  return [
    price({
      id: "keep",
      label: `Keep ${SHIPPING_ROUTES[route].label}`,
      arrivalDay: getArrivalDay({ vessel, route }) + INLAND_DAYS,
      recoveryCost: route === "cape" ? containers * REROUTE_COST_PER_CONTAINER : 0,
      blocker: null,
    }),
    price({
      id: "reroute",
      label: "Reroute via the Cape",
      arrivalDay: getArrivalDay({ vessel, route: "cape" }) + INLAND_DAYS,
      recoveryCost: containers * REROUTE_COST_PER_CONTAINER,
      blocker: route === "cape" ? "Already on the Cape route" : canTakeCape(vessel) ? null : "Vessel is past the Cape turn",
    }),
    price({ id: "air", label: "Air freight", arrivalDay: AIR_FREIGHT_DAYS, recoveryCost: airFreightCost, blocker: null }),
    price({
      id: "swap",
      label: `Swap to ${alternate.supplier}`,
      arrivalDay: alternate.leadDays,
      recoveryCost: alternate.extraCost,
      blocker: alternate.stockUnits < units ? `Only ${alternate.stockUnits.toLocaleString("en-US")} of ${units.toLocaleString("en-US")} in stock` : null,
    }),
  ];
}

export function getRecoveryChecks({ gapDays, recoveryCost, blocker, id }: Recovery) {
  return [
    { label: "An action other than the current plan", isMet: id !== "keep" },
    { label: blocker ?? "Option is available", isMet: blocker === null },
    { label: gapDays > 0 ? `Still ${gapDays.toFixed(1)} days without stock` : "Arrives before stock runs out", isMet: gapDays === 0 },
    { label: `Cost within the $${APPROVAL_LIMIT.toLocaleString("en-US")} approval limit`, isMet: recoveryCost <= APPROVAL_LIMIT },
  ];
}

export function assessShipments({
  routes,
  decisions,
}: {
  routes: Readonly<Record<string, RouteName>>;
  decisions: Readonly<Record<string, RecoveryId>>;
}): AssessedShipment[] {
  return SHIPMENTS.map((shipment) => {
    const vessel = VESSELS.find(({ id }) => id === shipment.vesselId);
    if (!vessel) throw new Error(`Shipment ${shipment.id} has no vessel`);
    const route = routes[vessel.id] ?? "suez";
    const recoveries = getRecoveries({ shipment, vessel, route });
    const decision = decisions[shipment.id] ?? "keep";
    const current = recoveries.find(({ id }) => id === decision) ?? recoveries[0];
    if (!current) throw new Error(`Shipment ${shipment.id} has no plan`);
    return { ...shipment, vessel, route, recoveries, current, stockoutDay: getStockoutDay(shipment), isRecovered: decision !== "keep" };
  }).sort((first, second) => second.current.gapDays - first.current.gapDays);
}

export function formatDay(day: number): string {
  return `Day ${Math.round(day)}`;
}

export function formatDollars(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function getWaitIntent(waitDays: number): "danger" | "warning" | "success" {
  if (waitDays > LONG_WAIT_DAYS) return "danger";
  return waitDays >= SHORT_WAIT_DAYS ? "warning" : "success";
}
