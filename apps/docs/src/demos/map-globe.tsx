'use client';

import { WORLD_GEOJSON_URL } from '@splitscale/ferrite-blocks';
import { MapGeoJSON } from '@splitscale/ferrite-map';
import { MapDemo } from '@/components/map-demo';

const GLOBE = { type: 'globe' as const };

export function MapGlobe() {
  return (
    <MapDemo blank projection={GLOBE} center={[20, 20]} zoom={1.4}>
      <MapGeoJSON data={WORLD_GEOJSON_URL} />
    </MapDemo>
  );
}
