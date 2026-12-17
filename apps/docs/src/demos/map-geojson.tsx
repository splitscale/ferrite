'use client';

import { WORLD_GEOJSON_URL, type CountryProperties } from '@splitscale/ferrite-blocks';
import { MapGeoJSON, type MapGeoJSONEvent } from '@splitscale/ferrite-map';
import { useState } from 'react';
import { MapDemo } from '@/components/map-demo';
import { WORLD_VIEW } from '@/lib/constants/map-demo';

const HOVER_PAINT = { 'fill-color': 'var(--frte-intent-primary)' };

export function MapGeoJSONDemo() {
  const [country, setCountry] = useState<MapGeoJSONEvent<CountryProperties> | null>(null);
  return (
    <MapDemo blank {...WORLD_VIEW}>
      <MapGeoJSON<CountryProperties>
        data={WORLD_GEOJSON_URL}
        promoteId="NAME_LONG"
        fillHoverPaint={HOVER_PAINT}
        interactive
        onHover={setCountry}
      />
      <div className="absolute top-2 left-2 rounded-sm border border-border-strong bg-surface-raised px-2 py-1 text-body-sm text-fg">
        {country?.feature.properties.NAME_LONG ?? 'Hover a country'}
      </div>
    </MapDemo>
  );
}
