const METERS_PER_KILOMETER = 1000;
const SECONDS_PER_MINUTE = 60;

export function formatDistance(meters: number): string {
  return meters < METERS_PER_KILOMETER ? `${Math.round(meters)} m` : `${(meters / METERS_PER_KILOMETER).toFixed(1)} km`;
}

export function formatDuration(seconds: number): string {
  return `${Math.max(1, Math.round(seconds / SECONDS_PER_MINUTE))} min`;
}
