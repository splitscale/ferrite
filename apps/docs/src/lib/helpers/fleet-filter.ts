import type { DroneRow, FleetFilterInput } from '@/lib/types/fleet';

type DronePredicate = (row: DroneRow) => boolean;

export function buildFleetFilter({ query, state }: FleetFilterInput): DronePredicate | null {
  const needle = query.trim().toLowerCase();
  if (needle === '' && state === 'all') return null;
  return (row) => (state === 'all' || row.state === state) && row.searchText.includes(needle);
}
