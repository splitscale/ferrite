'use client';

import { MapControls } from '@splitscale/ferrite-map';
import { MapDemo } from '@/components/map-demo';
import { CITY_VIEW } from '@/lib/constants/map-demo';

export function MapControlsDemo() {
  return (
    <MapDemo {...CITY_VIEW} bearing={-20} pitch={40}>
      <MapControls position="bottom-left" showCompass showLocate showFullscreen />
    </MapDemo>
  );
}
