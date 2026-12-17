import type { MapCoordinates } from "@splitscale/ferrite-map";
import type { FeederDefinition, Substation } from "@/lib/types/grid-storm-response";

export const GRID_VIEW = { center: [-82.33, 28.04] as MapCoordinates, zoom: 9.55 };

export const STORM_HOURS = { start: 0, end: 24, step: 0.5 };

export const STORM_CLOCK_START_HOUR = 6;

export const STORM = {
  path: [
    { hour: 0, position: [-83.6, 27.3] as MapCoordinates },
    { hour: 12, position: [-82.52, 28.02] as MapCoordinates },
    { hour: 24, position: [-81.7, 28.95] as MapCoordinates },
  ],
  peakGustKmh: 125,
  calmGustKmh: 30,
  radiusKm: 30,
};

export const GUST_BANDS = [
  { id: "stop-work", gustKmh: 64, label: "Over 64 km/h, crews stand down", intent: "warning" },
  { id: "severe", gustKmh: 93, label: "Over 93 km/h, severe", intent: "danger" },
] as const;

export const STOP_WORK_GUST_KMH = 64;

export const RISK_TIERS = {
  high: { label: "High", range: "65 and up", minScore: 65, intent: "danger", color: "var(--frte-intent-danger)" },
  elevated: { label: "Elevated", range: "45 to 64", minScore: 45, intent: "warning", color: "var(--frte-intent-warning)" },
  normal: { label: "Normal", range: "under 45", minScore: 0, intent: "success", color: "var(--frte-intent-success)" },
} as const;

export const RISK_WEIGHTS = { gust: 0.4, clearance: 0.45, trimAge: 0.15 };

export const CLEARANCE_LIMIT_M = 1.2;

export const SAFE_CLEARANCE_M = 3;

export const TRIM_CYCLE_YEARS = 5;

export const RESTORE_MINUTES = 240;

export const HOURS_PER_SPAN = 1.5;

export const CREWS_AVAILABLE = 8;

export const CREW_TRAVEL_HOURS = 1;

export const SUBSTATIONS: Substation[] = [
  { id: "SEF", name: "Seffner", capacityMva: 56, longitude: -82.2757, latitude: 27.9836 },
  { id: "BRA", name: "Brandon", capacityMva: 80, longitude: -82.2859, latitude: 27.9378 },
  { id: "PLC", name: "Plant City", capacityMva: 60, longitude: -82.1129, latitude: 28.0186 },
  { id: "THO", name: "Thonotosassa", capacityMva: 28, longitude: -82.3023, latitude: 28.0614 },
  { id: "LKW", name: "Lakeland West", capacityMva: 75, longitude: -82.005, latitude: 28.0395 },
  { id: "ZEP", name: "Zephyrhills", capacityMva: 40, longitude: -82.1812, latitude: 28.2336 },
];

export const FEEDERS: FeederDefinition[] = [
  {
    id: "SEF-01",
    substationId: "SEF",
    customers: 2140,
    yearsSinceTrim: 4.2,
    pathKm: [[0, 0], [0, 2.1], [3.4, 2.1], [3.4, 5.2]],
    spans: [
      { id: "SP-1104", segment: 1, clearanceM: 0.6, species: "Laurel oak", growthMPerYear: 0.9 },
      { id: "SP-1107", segment: 2, clearanceM: 1.0, species: "Water oak", growthMPerYear: 1.1 },
    ],
    facilities: [{ name: "Seffner Water Works", kind: "Water plant", segment: 2 }],
  },
  {
    id: "SEF-02",
    substationId: "SEF",
    customers: 1680,
    yearsSinceTrim: 1.1,
    pathKm: [[0, 0], [2.6, 0], [2.6, -1.8], [6.1, -1.8]],
    spans: [{ id: "SP-1121", segment: 2, clearanceM: 2.4, species: "Sabal palm", growthMPerYear: 0.3 }],
    facilities: [],
  },
  {
    id: "BRA-01",
    substationId: "BRA",
    customers: 3210,
    yearsSinceTrim: 3.6,
    pathKm: [[0, 0], [0, -2.8], [3.1, -2.8], [3.1, -5.4]],
    spans: [
      { id: "SP-1203", segment: 0, clearanceM: 1.1, species: "Live oak", growthMPerYear: 0.6 },
      { id: "SP-1208", segment: 2, clearanceM: 0.8, species: "Slash pine", growthMPerYear: 0.8 },
    ],
    facilities: [{ name: "Brandon General", kind: "Hospital", segment: 1 }],
  },
  {
    id: "BRA-02",
    substationId: "BRA",
    customers: 2875,
    yearsSinceTrim: 2.3,
    pathKm: [[0, 0], [-3.2, 0], [-3.2, -2.2], [-5.4, -2.2]],
    spans: [{ id: "SP-1214", segment: 1, clearanceM: 1.7, species: "Water oak", growthMPerYear: 1.1 }],
    facilities: [{ name: "County Operations Center", kind: "Emergency operations", segment: 0 }],
  },
  {
    id: "PLC-01",
    substationId: "PLC",
    customers: 1930,
    yearsSinceTrim: 4.8,
    pathKm: [[0, 0], [0, -3.4], [-4.2, -3.4], [-4.2, -6.8]],
    spans: [
      { id: "SP-1302", segment: 0, clearanceM: 0.9, species: "Laurel oak", growthMPerYear: 0.9 },
      { id: "SP-1305", segment: 1, clearanceM: 0.5, species: "Slash pine", growthMPerYear: 0.8 },
      { id: "SP-1309", segment: 2, clearanceM: 1.9, species: "Live oak", growthMPerYear: 0.6 },
    ],
    facilities: [{ name: "Plant City Medical", kind: "Hospital", segment: 0 }],
  },
  {
    id: "PLC-02",
    substationId: "PLC",
    customers: 1245,
    yearsSinceTrim: 2.9,
    pathKm: [[0, 0], [3.8, 0], [3.8, 3.6], [6.4, 3.6]],
    spans: [{ id: "SP-1316", segment: 1, clearanceM: 1.4, species: "Water oak", growthMPerYear: 1.1 }],
    facilities: [],
  },
  {
    id: "THO-01",
    substationId: "THO",
    customers: 980,
    yearsSinceTrim: 3.9,
    pathKm: [[0, 0], [0, 4.4], [4.9, 4.4]],
    spans: [{ id: "SP-1402", segment: 0, clearanceM: 1.1, species: "Laurel oak", growthMPerYear: 0.9 }],
    facilities: [],
  },
  {
    id: "LKW-01",
    substationId: "LKW",
    customers: 2460,
    yearsSinceTrim: 1.8,
    pathKm: [[0, 0], [3.3, 0], [3.3, -3.9], [5.1, -3.9]],
    spans: [{ id: "SP-1503", segment: 1, clearanceM: 2.1, species: "Live oak", growthMPerYear: 0.6 }],
    facilities: [{ name: "Lakeland West Clinic", kind: "Hospital", segment: 2 }],
  },
  {
    id: "LKW-02",
    substationId: "LKW",
    customers: 1590,
    yearsSinceTrim: 4.4,
    pathKm: [[0, 0], [0, 4.8], [-3.7, 4.8], [-3.7, 7.6]],
    spans: [{ id: "SP-1511", segment: 2, clearanceM: 0.9, species: "Slash pine", growthMPerYear: 0.8 }],
    facilities: [],
  },
  {
    id: "ZEP-01",
    substationId: "ZEP",
    customers: 1385,
    yearsSinceTrim: 0.7,
    pathKm: [[0, 0], [0, -4.1], [2.8, -4.1], [2.8, -6.6]],
    spans: [{ id: "SP-1604", segment: 1, clearanceM: 2.8, species: "Sabal palm", growthMPerYear: 0.3 }],
    facilities: [],
  },
];

export const CUSTOMERS_SERVED = 118_400;
