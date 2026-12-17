import type { AnalyticsCity, DeviceShare } from "@/lib/types/analytics-map";
import type { BreakdownRow } from "@/lib/types/breakdown";

export const ANALYTICS_VIEW = { center: [-2, 16] as [number, number], zoom: 1.4, minZoom: 1.4, maxZoom: 4 };

export const BUBBLE_PX_PER_USER = 3;

export const ANALYTICS_TOTAL = "17,234";

export const ANALYTICS_GROWTH = "+12.5%";

export const ANALYTICS_CITIES: AnalyticsCity[] = [
  { city: "San Francisco", longitude: -122.4194, latitude: 37.7749, users: 16 },
  { city: "New York", longitude: -74.006, latitude: 40.7128, users: 15 },
  { city: "Toronto", longitude: -79.3832, latitude: 43.6532, users: 11 },
  { city: "Mexico City", longitude: -99.1332, latitude: 19.4326, users: 10 },
  { city: "Sao Paulo", longitude: -46.6333, latitude: -23.5505, users: 12 },
  { city: "Buenos Aires", longitude: -58.3816, latitude: -34.6037, users: 9 },
  { city: "London", longitude: -0.1276, latitude: 51.5074, users: 14 },
  { city: "Berlin", longitude: 13.405, latitude: 52.52, users: 11 },
  { city: "Paris", longitude: 2.3522, latitude: 48.8566, users: 13 },
  { city: "Madrid", longitude: -3.7038, latitude: 40.4168, users: 10 },
  { city: "Cairo", longitude: 31.2357, latitude: 30.0444, users: 9 },
  { city: "Lagos", longitude: 3.3792, latitude: 6.5244, users: 10 },
  { city: "Mumbai", longitude: 72.8777, latitude: 19.076, users: 13 },
  { city: "Dubai", longitude: 55.2708, latitude: 25.2048, users: 11 },
  { city: "Seoul", longitude: 126.978, latitude: 37.5665, users: 12 },
  { city: "Singapore", longitude: 103.8198, latitude: 1.3521, users: 10 },
  { city: "Tokyo", longitude: 139.6917, latitude: 35.6895, users: 12 },
  { city: "Sydney", longitude: 151.2093, latitude: -33.8688, users: 9 },
  { city: "Auckland", longitude: 174.7633, latitude: -36.8485, users: 8 },
];

export const USERS_PER_DAY = [420, 468, 512, 390, 540, 305, 268, 498, 610, 472, 845, 690, 360, 322, 588, 654, 720, 505, 932, 410, 372, 640, 712, 598, 1040, 805, 445, 398, 702, 868];

export const DEVICE_SHARES: DeviceShare[] = [
  { name: "Desktop", percent: 73.3, intent: "primary" },
  { name: "Mobile", percent: 25, intent: "success" },
  { name: "Tablet", percent: 1.7, intent: "warning" },
];

export const VISITED_PAGES: BreakdownRow[] = [
  { label: "Home", value: 31 },
  { label: "Pricing", value: 23 },
  { label: "Docs / Basic Map", value: 18 },
  { label: "Installation", value: 12 },
  { label: "Components", value: 9 },
  { label: "Blog", value: 6 },
];

export const REFERRERS: BreakdownRow[] = [
  { label: "google", value: 38 },
  { label: "direct", value: 26 },
  { label: "github.com", value: 19 },
  { label: "x.com", value: 11 },
  { label: "ui.shadcn.com", value: 8 },
  { label: "other", value: 5 },
];

export const COUNTRIES: BreakdownRow[] = [
  { label: "United States", value: 27 },
  { label: "India", value: 14 },
  { label: "United Kingdom", value: 8 },
  { label: "Germany", value: 6 },
  { label: "Japan", value: 4 },
  { label: "Australia", value: 2 },
];

export const BROWSERS: BreakdownRow[] = [
  { label: "Chrome", value: 52 },
  { label: "Safari", value: 21 },
  { label: "Firefox", value: 14 },
  { label: "Edge", value: 8 },
  { label: "Other", value: 5 },
];
