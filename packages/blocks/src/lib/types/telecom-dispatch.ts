import type { MapPosition } from "@splitscale/ferrite-map";

export type SiteStatus = "Up" | "Degraded" | "Down";

export type CellSite = MapPosition & { id: string; name: string; customers: number; hasMicrowaveBackup: boolean; stop: number };

export type Skill = "Fiber splicing" | "Tower climbing" | "Power systems";

export type PartNeed = { number: string; name: string; quantity: number };

export type AlarmSeverity = "Critical" | "Major" | "Minor";

export type DispatchJob = MapPosition & {
  id: string;
  title: string;
  severity: AlarmSeverity;
  priority: "P1" | "P2" | "P3";
  skill: Skill;
  parts: PartNeed[];
  slaMinutes: number;
  elapsedMinutes: number;
  repairMinutes: number;
  siteIds: string[];
};

export type Technician = MapPosition & {
  id: string;
  name: string;
  status: "Available" | "En route" | "On site" | "Break";
  skills: Skill[];
  shiftMinutesLeft: number;
  van: Readonly<Record<string, number>>;
};

export type TechnicianMatch = {
  technician: Technician;
  driveMinutes: number;
  missingParts: PartNeed[];
  hasSkill: boolean;
  finishMinutes: number;
  isReady: boolean;
};

export type TelecomLayer = "sites" | "fiber" | "technicians" | "isochrones";

export type SiteState = CellSite & { status: SiteStatus };
