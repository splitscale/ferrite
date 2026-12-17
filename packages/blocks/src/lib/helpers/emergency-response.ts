import { closeRing, getOffset, isInRing, isLineInRing, type MapCoordinates } from "@splitscale/ferrite-map";
import {
  EVACUATION_ZONES,
  FACILITIES,
  FIRE,
  INCIDENT_CLOCK_START_HOUR,
  INCIDENT_HOURS,
  MOBILIZATION_HOURS,
  RESIDENTS_PER_VEHICLE,
  SHELTER_SHARE,
  SUPPLY_DAYS,
  WATER_LITERS_PER_PERSON_DAY,
} from "@/lib/constants/emergency-response";
import type { AssessedZone, EvacuationLevel, EvacuationZone, Shelter, Warehouse } from "@/lib/types/emergency-response";
import type { ActionCheck } from "@/lib/types/workspace";

const FULL_TURN = 2 * Math.PI;
const DEGREES_TO_RADIANS = Math.PI / 180;
const HEAD_SHARPNESS = 3;
const ACRES_PER_KM2 = 247.105;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;

function getFireReach(hour: number): (readonly [eastKm: number, northKm: number])[] {
  const heading = Math.PI / 2 - FIRE.headingDegrees * DEGREES_TO_RADIANS;
  return FIRE.shape.map((roughness, index) => {
    const angle = (index / FIRE.shape.length) * FULL_TURN;
    const towardHead = Math.max(0, Math.cos(angle - heading)) ** HEAD_SHARPNESS;
    const radiusKm = (FIRE.startRadiusKm + hour * (FIRE.flankRateKmh + FIRE.headRateKmh * towardHead)) * roughness;
    return [Math.cos(angle) * radiusKm, Math.sin(angle) * radiusKm];
  });
}

export function getPerimeter(hour: number): MapCoordinates[] {
  return getFireReach(hour).map(([eastKm, northKm]) => getOffset({ from: FIRE.origin, eastKm, northKm }));
}

export function getPerimeterAcres(hour: number): number {
  const reach = getFireReach(hour);
  const doubleArea = reach.reduce((total, [x, y], index) => {
    const [nextX, nextY] = reach[(index + 1) % reach.length] ?? [x, y];
    return total + x * nextY - nextX * y;
  }, 0);
  return (Math.abs(doubleArea) / 2) * ACRES_PER_KM2;
}

function doesFireReach({ zone, hour }: { zone: EvacuationZone; hour: number }): boolean {
  const perimeter = getPerimeter(hour);
  return isLineInRing(closeRing(zone.coordinates), perimeter) || perimeter.some((point) => isInRing(point, zone.coordinates));
}

const FORECAST_HOURS = Array.from(
  { length: (INCIDENT_HOURS.end - INCIDENT_HOURS.start) / INCIDENT_HOURS.step + 1 },
  (_, index) => INCIDENT_HOURS.start + index * INCIDENT_HOURS.step,
);

const IMPACT_HOURS = new Map(
  EVACUATION_ZONES.map((zone) => [zone.id, FORECAST_HOURS.find((hour) => doesFireReach({ zone, hour })) ?? null]),
);

export function getClearanceHours({ residents, roadCapacityPerHour }: EvacuationZone): number {
  return MOBILIZATION_HOURS + residents / RESIDENTS_PER_VEHICLE / roadCapacityPerHour;
}

export function assessZones({ levels, hour }: { levels: Readonly<Record<string, EvacuationLevel>>; hour: number }): AssessedZone[] {
  return EVACUATION_ZONES.map((zone) => {
    const impactHour = IMPACT_HOURS.get(zone.id) ?? null;
    return {
      ...zone,
      level: levels[zone.id] ?? zone.initialLevel,
      impactHour,
      clearanceHours: getClearanceHours(zone),
      isBurning: impactHour !== null && impactHour <= hour,
    };
  });
}

export function getShelterNeed({ residents }: { residents: number }): number {
  return Math.ceil(residents * SHELTER_SHARE);
}

export function getSpaces({ capacity, occupancy }: Shelter): number {
  return capacity - occupancy;
}

export function getWaterNeed(people: number): number {
  return Math.ceil(people * WATER_LITERS_PER_PERSON_DAY * SUPPLY_DAYS);
}

export function getTransportNeed(zoneId: string): number {
  return FACILITIES.filter((facility) => facility.zoneId === zoneId).reduce((total, { needsTransport }) => total + needsTransport, 0);
}

export function formatIncidentTime(hour: number): string {
  const clock = INCIDENT_CLOCK_START_HOUR + hour;
  const minutes = Math.round((clock % 1) * MINUTES_PER_HOUR);
  return `${String(Math.floor(clock) % HOURS_PER_DAY).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getEvacuationChecks({
  zone,
  level,
  shelter,
  ambulances,
  hour,
}: {
  zone: AssessedZone;
  level: EvacuationLevel;
  shelter: Shelter;
  ambulances: number;
  hour: number;
}): ActionCheck[] {
  if (level === "none") return [{ label: "Fire is not forecast to reach this zone", isMet: zone.impactHour === null }];
  const clearHour = hour + zone.clearanceHours;
  const need = getShelterNeed(zone);
  const transport = getTransportNeed(zone.id);
  return [
    { label: zone.level === level ? "Zone is already at this level" : "Zone is not at this level yet", isMet: zone.level !== level },
    {
      label:
        zone.impactHour === null
          ? "Fire is not forecast to reach this zone"
          : `Zone clear by ${formatIncidentTime(clearHour)}, fire forecast at ${formatIncidentTime(zone.impactHour)}`,
      isMet: zone.impactHour === null || clearHour <= zone.impactHour,
    },
    { label: `${getSpaces(shelter)} spaces for about ${need} people`, isMet: getSpaces(shelter) >= need },
    { label: `${ambulances} ambulances available, ${transport} needed`, isMet: ambulances >= transport },
  ];
}

export function getSupplyChecks({ shelter, warehouse, liters }: { shelter: Shelter; warehouse: Warehouse; liters: number }): ActionCheck[] {
  const need = Math.max(0, getWaterNeed(shelter.occupancy) - shelter.waterLiters);
  return [
    { label: "Quantity is more than zero", isMet: liters > 0 },
    { label: `Covers the ${need.toLocaleString("en-US")} L short for ${SUPPLY_DAYS} days`, isMet: liters >= need },
    { label: `${warehouse.waterLiters.toLocaleString("en-US")} L in stock at ${warehouse.name}`, isMet: liters <= warehouse.waterLiters },
  ];
}

export function getZoneLabel({ coordinates }: EvacuationZone): MapCoordinates {
  const total = coordinates.reduce<MapCoordinates>(([x, y], [longitude, latitude]) => [x + longitude, y + latitude], [0, 0]);
  return [total[0] / coordinates.length, total[1] / coordinates.length];
}
