'use client';

import { useWorldData } from '@splitscale/ferrite-blocks';
import { MapDots } from '@splitscale/ferrite-map';
import { MapDemo } from '@/components/map-demo';
import { WORLD_VIEW } from '@/lib/constants/map-demo';

export function MapDotsDemo() {
  const world = useWorldData();
  return (
    <MapDemo blank {...WORLD_VIEW} loading={!world}>
      {world ? <MapDots data={world} spacing={2.5} /> : null}
    </MapDemo>
  );
}
