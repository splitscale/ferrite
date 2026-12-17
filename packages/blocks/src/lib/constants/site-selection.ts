import type { MapCoordinates } from "@splitscale/ferrite-map";
import type { Candidate, Store } from "@/lib/types/site-selection";

export const SITE_VIEW = { center: [-97.765, 30.37] as MapCoordinates, zoom: 9.4 };

export const H3_RESOLUTION = 7;

export const H3_RINGS = 10;

export const HUFF_DISTANCE_POWER = 3;

export const MIN_DISTANCE_KM = 1.5;

export const SPEND_SHARE_OF_INCOME = 0.0048;

export const GROSS_MARGIN = 0.38;

export const OPERATING_COST_SHARE = 0.21;

export const LEASE_POLICY = { maxPaybackYears: 5, maxCannibalization: 0.15, maxRentPerSqFt: 42 };

export const GROWTH_CENTERS: { center: MapCoordinates; households: number; income: number }[] = [
  { center: [-97.7431, 30.2672], households: 5200, income: 82_000 },
  { center: [-97.7394, 30.4022], households: 3900, income: 98_000 },
  { center: [-97.6789, 30.5083], households: 3600, income: 94_000 },
  { center: [-97.8203, 30.5052], households: 3300, income: 112_000 },
  { center: [-97.62, 30.4394], households: 2900, income: 101_000 },
  { center: [-97.8, 30.2], households: 2700, income: 88_000 },
  { center: [-97.9406, 30.3085], households: 1100, income: 152_000 },
];

export const OWN_STORES: Store[] = [
  { id: "ST-03", name: "Domain North", areaSqFt: 32_000, longitude: -97.7245, latitude: 30.4016 },
  { id: "ST-07", name: "South Lamar", areaSqFt: 26_000, longitude: -97.7772, latitude: 30.2468 },
  { id: "ST-11", name: "Round Rock", areaSqFt: 34_000, longitude: -97.6724, latitude: 30.5126 },
];

export const COMPETITORS: Store[] = [
  { id: "C-1", name: "Competitor, Mueller", areaSqFt: 30_000, longitude: -97.7012, latitude: 30.2979 },
  { id: "C-2", name: "Competitor, Sunset Valley", areaSqFt: 28_000, longitude: -97.8146, latitude: 30.2262 },
  { id: "C-3", name: "Competitor, Lakeline", areaSqFt: 36_000, longitude: -97.7955, latitude: 30.4747 },
  { id: "C-4", name: "Competitor, Pflugerville", areaSqFt: 24_000, longitude: -97.5868, latitude: 30.4561 },
  { id: "C-9", name: "Competitor, La Frontera", areaSqFt: 33_000, longitude: -97.6951, latitude: 30.4853 },
  { id: "C-10", name: "Competitor, Wolf Ranch", areaSqFt: 31_000, longitude: -97.6954, latitude: 30.6311 },
  { id: "C-6", name: "Competitor, Downtown", areaSqFt: 22_000, longitude: -97.7501, latitude: 30.2712 },
  { id: "C-7", name: "Competitor, Lakeway", areaSqFt: 14_000, longitude: -97.9688, latitude: 30.3522 },
  { id: "C-8", name: "Competitor, Slaughter Lane", areaSqFt: 30_000, longitude: -97.8242, latitude: 30.1742 },
  { id: "C-5", name: "Competitor, Arboretum", areaSqFt: 27_000, longitude: -97.7531, latitude: 30.3914 },
];

export const DEMAND_RAMP = [
  "color-mix(in oklab, var(--frte-intent-primary) 12%, transparent)",
  "color-mix(in oklab, var(--frte-intent-primary) 45%, transparent)",
  "color-mix(in oklab, var(--frte-intent-primary) 85%, transparent)",
] as const;

export const CANDIDATES: Candidate[] = [
  { id: "LS-201", name: "Cedar Park, Whitestone", areaSqFt: 30_000, rentPerSqFt: 29, fitOutCost: 3_900_000, leaseYears: 10, longitude: -97.8301, latitude: 30.5227 },
  { id: "LS-204", name: "Burnet Road", areaSqFt: 24_000, rentPerSqFt: 38, fitOutCost: 3_400_000, leaseYears: 10, longitude: -97.7388, latitude: 30.3702 },
  { id: "LS-209", name: "Downtown, Second Street", areaSqFt: 18_000, rentPerSqFt: 56, fitOutCost: 4_100_000, leaseYears: 7, longitude: -97.7462, latitude: 30.2651 },
  { id: "LS-213", name: "Bee Cave Galleria", areaSqFt: 26_000, rentPerSqFt: 34, fitOutCost: 3_700_000, leaseYears: 10, longitude: -97.9432, latitude: 30.3071 },
];

export const CELL_MEASURES = {
  demand: { label: "Yearly category spend", low: "$0M", high: "$2.5M", max: 2_500_000 },
  income: { label: "Median household income", low: "$78k", high: "$130k", min: 78_000, max: 130_000 },
  share: { label: "Share this site would win", low: "0%", high: "60%", max: 0.6 },
} as const;
