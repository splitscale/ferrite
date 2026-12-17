import { useEffect, useState } from 'react';
import type { MapDotsProps } from '@splitscale/ferrite-map';
import { WORLD_GEOJSON_URL } from '@/lib/constants/map-demo';

export type CountryProperties = { NAME_LONG: string };
export type WorldData = MapDotsProps<CountryProperties>['data'];

export function useWorldData(): WorldData | null {
  const [world, setWorld] = useState<WorldData | null>(null);

  useEffect(() => {
    const request = new AbortController();
    const load = async () => {
      const response = await fetch(WORLD_GEOJSON_URL, { signal: request.signal });
      if (response.ok) setWorld((await response.json()) as WorldData);
    };
    load().catch((error: unknown) => {
      if (!request.signal.aborted) throw error;
    });
    return () => request.abort();
  }, []);

  return world;
}
