import { getOffset, type MapCoordinates } from "@splitscale/ferrite-map";
import type { EvacuationZone, Facility, Resource, Shelter, Warehouse } from "@/lib/types/emergency-response";

const VALLEY_CENTER: MapCoordinates = [-122.547, 38.413];

const place = (offsets: readonly (readonly [number, number])[]) =>
  offsets.map(([eastKm, northKm]) => getOffset({ from: VALLEY_CENTER, eastKm, northKm }));

export const EMERGENCY_VIEW = { center: [-122.585, 38.4] as MapCoordinates, zoom: 10.6 };

export const INCIDENT_HOURS = { start: 0, end: 12, step: 0.25 };

export const INCIDENT_CLOCK_START_HOUR = 10;

export const FIRE = {
  origin: getOffset({ from: VALLEY_CENTER, eastKm: 7.6, northKm: 6.2 }),
  startRadiusKm: 0.9,
  flankRateKmh: 0.12,
  headRateKmh: 0.95,
  headingDegrees: 218,
  containmentPercent: 5,
  shape: [1, 0.92, 1.08, 0.96, 1.12, 0.9, 1.04, 1.1, 0.94, 1.02, 0.88, 1.06, 1, 0.95, 1.09, 0.93, 1.05, 0.98, 1.1, 0.91, 1.03, 1, 0.94, 1.07],
};

export const EVACUATION_LEVELS = {
  none: { label: "No notice", intent: "none", color: "var(--frte-text-muted)" },
  warning: { label: "Evacuation Warning", intent: "warning", color: "var(--frte-intent-warning)" },
  order: { label: "Evacuation Order", intent: "danger", color: "var(--frte-intent-danger)" },
} as const;

export const RESIDENTS_PER_VEHICLE = 2.1;

export const MOBILIZATION_HOURS = 1;

export const SHELTER_SHARE = 0.15;

export const WATER_LITERS_PER_PERSON_DAY = 3.8;

export const SUPPLY_DAYS = 3;

export const EVACUATION_ZONES: EvacuationZone[] = [
  {
    id: "SV-11", name: "Adobe Canyon", residents: 640, roadCapacityPerHour: 280, initialLevel: "order",
    coordinates: place([[1.8, 2.2], [6.1, 4.2], [5.2, 7.2], [0.9, 5.4]]),
  },
  {
    id: "SV-12", name: "Kenwood", residents: 1870, roadCapacityPerHour: 620, initialLevel: "order",
    coordinates: place([[-2.2, -1.2], [1.6, -2.6], [4.4, 0.8], [6.1, 4.2], [1.8, 2.2], [-0.6, 2.6]]),
  },
  {
    id: "SV-13", name: "Glen Ellen", residents: 2240, roadCapacityPerHour: 540, initialLevel: "warning",
    coordinates: place([[1.6, -2.6], [-0.8, -6.4], [4.6, -7.6], [7.4, -2.8], [4.4, 0.8]]),
  },
  {
    id: "SV-14", name: "Oakmont", residents: 4510, roadCapacityPerHour: 980, initialLevel: "none",
    coordinates: place([[-2.2, -1.2], [-0.6, 2.6], [0.9, 5.4], [-4.6, 6.0], [-7.2, 1.6]]),
  },
  {
    id: "SV-15", name: "Bennett Valley", residents: 3120, roadCapacityPerHour: 760, initialLevel: "none",
    coordinates: place([[-2.2, -1.2], [-7.2, 1.6], [-9.6, -3.4], [-4.4, -6.6], [-0.8, -6.4], [1.6, -2.6]]),
  },
];

export const FACILITIES: Facility[] = [
  { id: "F1", name: "Valley Oaks Care Home", kind: "Care home", zoneId: "SV-12", needsTransport: 2, longitude: -122.5431, latitude: 38.4152 },
  { id: "F2", name: "Kenwood Elementary", kind: "School", zoneId: "SV-12", needsTransport: 0, longitude: -122.5508, latitude: 38.4188 },
  { id: "F3", name: "Glen Ellen Water Plant", kind: "Water plant", zoneId: "SV-13", needsTransport: 0, longitude: -122.5236, latitude: 38.3655 },
  { id: "F4", name: "Oakmont Senior Living", kind: "Care home", zoneId: "SV-14", needsTransport: 3, longitude: -122.6037, latitude: 38.4402 },
  { id: "F5", name: "Bennett Clinic", kind: "Hospital", zoneId: "SV-15", needsTransport: 2, longitude: -122.6081, latitude: 38.3862 },
];

export const SHELTERS: Shelter[] = [
  { id: "S1", name: "Santa Rosa Fairground", capacity: 1200, occupancy: 310, acceptsPets: true, hasGenerator: true, waterLiters: 2600, longitude: -122.7015, latitude: 38.4287 },
  { id: "S2", name: "Sonoma High Gym", capacity: 350, occupancy: 120, acceptsPets: false, hasGenerator: true, waterLiters: 1900, longitude: -122.4655, latitude: 38.2871 },
  { id: "S3", name: "Petaluma Community Hall", capacity: 900, occupancy: 0, acceptsPets: true, hasGenerator: false, waterLiters: 600, longitude: -122.6301, latitude: 38.2489 },
];

export const WAREHOUSES: Warehouse[] = [
  { id: "W1", name: "Rohnert Park depot", waterLiters: 9000, longitude: -122.7056, latitude: 38.3406 },
  { id: "W2", name: "Napa depot", waterLiters: 3200, longitude: -122.2869, latitude: 38.2975 },
];

export const RESOURCES: Resource[] = [
  { id: "E-2171", name: "Engine 2171", kind: "Engine", status: "Assigned", longitude: -122.4872, latitude: 38.4487 },
  { id: "E-2164", name: "Engine 2164", kind: "Engine", status: "Available", longitude: -122.5612, latitude: 38.4093 },
  { id: "HC-08", name: "Hand crew 8", kind: "Hand crew", status: "Assigned", longitude: -122.4755, latitude: 38.4368 },
  { id: "A-41", name: "Ambulance 41", kind: "Ambulance", status: "Available", longitude: -122.6712, latitude: 38.4401 },
  { id: "A-44", name: "Ambulance 44", kind: "Ambulance", status: "Available", longitude: -122.5899, latitude: 38.4255 },
  { id: "A-47", name: "Ambulance 47", kind: "Ambulance", status: "Out of service", longitude: -122.4601, latitude: 38.2955 },
  { id: "A-55", name: "Ambulance 55", kind: "Ambulance", status: "Available", longitude: -122.7198, latitude: 38.4512 },
  { id: "A-58", name: "Ambulance 58", kind: "Ambulance", status: "Available", longitude: -122.6402, latitude: 38.2455 },
  { id: "A-52", name: "Ambulance 52", kind: "Ambulance", status: "Available", longitude: -122.6488, latitude: 38.3402 },
];
