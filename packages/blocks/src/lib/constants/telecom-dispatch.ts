import { getOffset, type MapCoordinates } from "@splitscale/ferrite-map";
import type { CellSite, DispatchJob, Technician } from "@/lib/types/telecom-dispatch";

const HUB: MapCoordinates = [-104.9903, 39.7392];

const ROUTE_OFFSETS_KM = [
  [0, 0], [0, -3.2], [3.6, -3.2], [3.6, -7.4], [7.9, -7.4], [7.9, -12.1], [12.6, -12.1], [12.6, -16.8], [17.2, -16.8],
] as const;

export const FIBER_ROUTE = ROUTE_OFFSETS_KM.map(([eastKm, northKm]) => getOffset({ from: HUB, eastKm, northKm }));

export const CUT_STOP = 3;

export const FIBER_STRANDS = 144;

export const DISPATCH_VIEW = { center: [-104.93, 39.685] as MapCoordinates, zoom: 10.2 };

export const DRIVE = { northSouthKmh: 52, eastWestKmh: 44, startMinutes: 4 };

export const ISOCHRONE_BANDS = [
  { minutes: 45, label: "45 min", intent: "none" },
  { minutes: 30, label: "30 min", intent: "warning" },
  { minutes: 15, label: "15 min", intent: "success" },
] as const;

export const SITE_STATUS_META = {
  Up: { intent: "success" },
  Degraded: { intent: "warning" },
  Down: { intent: "danger" },
} as const;

export const SEVERITY_INTENT = { Critical: "danger", Major: "warning", Minor: "primary" } as const;

const site = ({ stop, ...rest }: Omit<CellSite, "longitude" | "latitude">): CellSite => {
  const [longitude, latitude] = FIBER_ROUTE[stop] ?? HUB;
  return { ...rest, stop, longitude, latitude };
};

export const CELL_SITES: CellSite[] = [
  site({ id: "DEN-014", name: "Union hub", customers: 5200, hasMicrowaveBackup: true, stop: 0 }),
  site({ id: "DEN-022", name: "Baker", customers: 3100, hasMicrowaveBackup: false, stop: 1 }),
  site({ id: "DEN-031", name: "Washington Park", customers: 2850, hasMicrowaveBackup: false, stop: 2 }),
  site({ id: "DEN-037", name: "University", customers: 2640, hasMicrowaveBackup: false, stop: 3 }),
  site({ id: "DEN-045", name: "Hampden", customers: 1980, hasMicrowaveBackup: false, stop: 4 }),
  site({ id: "DEN-052", name: "Tech Center", customers: 4420, hasMicrowaveBackup: true, stop: 5 }),
  site({ id: "DEN-058", name: "Greenwood", customers: 2210, hasMicrowaveBackup: false, stop: 6 }),
  site({ id: "DEN-063", name: "Centennial", customers: 1730, hasMicrowaveBackup: false, stop: 7 }),
  site({ id: "DEN-069", name: "Parker Road", customers: 1490, hasMicrowaveBackup: false, stop: 8 }),
];

const CUT_AT = getOffset({ from: HUB, eastKm: 5.4, northKm: -7.4 });

export const DISPATCH_JOBS: DispatchJob[] = [
  {
    id: "INC-70412", title: "Fiber cut, Hampden Ave", severity: "Critical", priority: "P1", skill: "Fiber splicing",
    longitude: CUT_AT[0], latitude: CUT_AT[1], slaMinutes: 240, elapsedMinutes: 35, repairMinutes: 150,
    parts: [
      { number: "CLS-144", name: "Splice closure, 144 fiber", quantity: 2 },
      { number: "TRY-24", name: "Splice tray, 24 fiber", quantity: 12 },
      { number: "CBL-SM144", name: "Single-mode cable, 50 m reel", quantity: 2 },
    ],
    siteIds: ["DEN-045", "DEN-052", "DEN-058", "DEN-063", "DEN-069"],
  },
  {
    id: "INC-70398", title: "Rectifier failure, Baker", severity: "Major", priority: "P2", skill: "Power systems",
    longitude: FIBER_ROUTE[1]?.[0] ?? HUB[0], latitude: FIBER_ROUTE[1]?.[1] ?? HUB[1],
    slaMinutes: 480, elapsedMinutes: 110, repairMinutes: 75,
    parts: [{ number: "RCT-3K", name: "Rectifier module, 48 V 3 kW", quantity: 1 }],
    siteIds: ["DEN-022"],
  },
  {
    id: "INC-70371", title: "Radio fault, sector 2, Union hub", severity: "Minor", priority: "P3", skill: "Tower climbing",
    longitude: HUB[0], latitude: HUB[1], slaMinutes: 1440, elapsedMinutes: 300, repairMinutes: 120,
    parts: [
      { number: "RRU-N41", name: "Remote radio unit, n41", quantity: 1 },
      { number: "JMP-3M", name: "RF jumper, 3 m", quantity: 4 },
    ],
    siteIds: ["DEN-014"],
  },
];

export const TECHNICIANS: Technician[] = [
  {
    id: "T-118", name: "R. Alvarez", status: "Available", skills: ["Power systems", "Tower climbing"], shiftMinutesLeft: 320,
    van: { "RCT-3K": 2, "JMP-3M": 6, "RRU-N41": 0 }, longitude: -104.9401, latitude: 39.6784,
  },
  {
    id: "T-124", name: "M. Osei", status: "Available", skills: ["Fiber splicing"], shiftMinutesLeft: 260,
    van: { "CLS-144": 1, "TRY-24": 14, "CBL-SM144": 2 }, longitude: -104.8872, latitude: 39.6531,
  },
  {
    id: "T-131", name: "J. Lindqvist", status: "Available", skills: ["Fiber splicing", "Power systems"], shiftMinutesLeft: 350,
    van: { "CLS-144": 3, "TRY-24": 18, "CBL-SM144": 4, "RCT-3K": 1 }, longitude: -105.0814, latitude: 39.7047,
  },
  {
    id: "T-137", name: "S. Nakata", status: "On site", skills: ["Fiber splicing"], shiftMinutesLeft: 300,
    van: { "CLS-144": 2, "TRY-24": 12, "CBL-SM144": 3 }, longitude: -104.9719, latitude: 39.646,
  },
  {
    id: "T-142", name: "D. Kowalski", status: "Available", skills: ["Tower climbing"], shiftMinutesLeft: 410,
    van: { "RRU-N41": 1, "JMP-3M": 8 }, longitude: -105.0166, latitude: 39.8012,
  },
  {
    id: "T-149", name: "A. Haddad", status: "Break", skills: ["Power systems"], shiftMinutesLeft: 280,
    van: { "RCT-3K": 1 }, longitude: -104.9987, latitude: 39.7215,
  },
];
