import type { MapCoordinates, MapPosition } from "@splitscale/ferrite-map";
import type { EVACUATION_LEVELS } from "@/lib/constants/emergency-response";

export type EvacuationLevel = keyof typeof EVACUATION_LEVELS;

export type EvacuationZone = {
  id: string;
  name: string;
  residents: number;
  roadCapacityPerHour: number;
  initialLevel: EvacuationLevel;
  coordinates: MapCoordinates[];
};

export type AssessedZone = EvacuationZone & {
  level: EvacuationLevel;
  impactHour: number | null;
  clearanceHours: number;
  isBurning: boolean;
};

export type FacilityKind = "Hospital" | "Care home" | "School" | "Water plant";

export type Facility = MapPosition & { id: string; name: string; kind: FacilityKind; zoneId: string; needsTransport: number };

export type Shelter = MapPosition & {
  id: string;
  name: string;
  capacity: number;
  occupancy: number;
  acceptsPets: boolean;
  hasGenerator: boolean;
  waterLiters: number;
};

export type Warehouse = MapPosition & { id: string; name: string; waterLiters: number };

export type ResourceStatus = "Available" | "Assigned" | "Out of service";

export type Resource = MapPosition & { id: string; name: string; kind: "Engine" | "Ambulance" | "Hand crew"; status: ResourceStatus };

export type EmergencyLayer = "perimeter" | "zones" | "shelters" | "resources";

export type EmergencyLink = "facilities" | "shelters" | "ambulances";

export type EvacuationOrder = { zoneId: string; level: EvacuationLevel; shelterId: string };
