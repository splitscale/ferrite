import type { VisitorChange, VisitorCountry, VisitorSource } from "@/lib/types/realtime-visitors";

export const UPDATE_INTERVAL_MS = 3000;

export const INITIAL_EVENTS = 104;

export const GLOBE_START: [number, number] = [14, 18];

export const FLAG_URL = "https://cdn.jsdelivr.net/npm/flag-icons@7.5.0/flags";

export const VISITOR_COUNTRIES: VisitorCountry[] = [
  {
    code: "US",
    name: "United States",
    longitude: -98,
    latitude: 39,
    visitors: 18,
    label: "bottom",
  },
  { code: "IN", name: "India", longitude: 79, latitude: 22, visitors: 13 },
  {
    code: "FR",
    name: "France",
    longitude: 2.5,
    latitude: 46.5,
    visitors: 9,
    label: "bottom",
  },
  { code: "BR", name: "Brazil", longitude: -52, latitude: -10, visitors: 8 },
  { code: "GB", name: "United Kingdom", longitude: -2, latitude: 54, visitors: 7 },
  { code: "JP", name: "Japan", longitude: 138, latitude: 36.5, visitors: 6 },
  { code: "NG", name: "Nigeria", longitude: 8, latitude: 9.5, visitors: 5 },
  { code: "CA", name: "Canada", longitude: -106, latitude: 57, visitors: 4 },
  {
    code: "AU",
    name: "Australia",
    longitude: 134,
    latitude: -25,
    visitors: 4,
    label: "bottom",
  },
  {
    code: "TR",
    name: "Türkiye",
    longitude: 35,
    latitude: 39,
    visitors: 3,
    label: "bottom",
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    longitude: 45,
    latitude: 24,
    visitors: 3,
    label: "bottom",
  },
  { code: "ZA", name: "South Africa", longitude: 24, latitude: -29, visitors: 3 },
  { code: "ID", name: "Indonesia", longitude: 114, latitude: -1, visitors: 2 },
  { code: "AR", name: "Argentina", longitude: -65, latitude: -35, visitors: 2 },
];

export const VISITOR_SOURCES: VisitorSource[] = [
  { name: "Google", visitors: 31 },
  { name: "Direct", visitors: 22 },
  { name: "GitHub", visitors: 14 },
  { name: "X", visitors: 9 },
  { name: "Reddit", visitors: 5 },
  { name: "Hacker News", visitors: 4 },
  { name: "Newsletter", visitors: 2 },
];

export const VISITOR_CHANGES: VisitorChange[] = [
  { code: "FR", source: "Google", change: 1 },
  { code: "NG", source: "GitHub", change: 1 },
  { code: "GB", source: "Direct", change: -1 },
  { code: "IN", source: "Google", change: 1 },
  { code: "SA", source: "Reddit", change: 1 },
  { code: "FR", source: "Google", change: -1 },
  { code: "BR", source: "X", change: 1 },
  { code: "US", source: "Direct", change: 1 },
  { code: "IN", source: "Google", change: -1 },
  { code: "GB", source: "GitHub", change: 1 },
  { code: "NG", source: "GitHub", change: -1 },
  { code: "JP", source: "X", change: 1 },
  { code: "US", source: "GitHub", change: -1 },
  { code: "SA", source: "Reddit", change: -1 },
  { code: "BR", source: "X", change: -1 },
  { code: "JP", source: "X", change: -1 },
];
