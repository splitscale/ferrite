'use client';

import { MapControls } from '@splitscale/ferrite-map';
import { MapDemo } from '@/components/map-demo';
import { CITY_VIEW } from '@/lib/constants/map-demo';

export function MapBasic() {
  return (
    <MapDemo {...CITY_VIEW}>
      <MapControls />
    </MapDemo>
  );
}
