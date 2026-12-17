'use client';

import { MapMarker, MarkerContent, MarkerDot, type MapPosition } from '@splitscale/ferrite-map';
import { useState } from 'react';
import { MapDemo } from '@/components/map-demo';
import { CITY_VIEW } from '@/lib/constants/map-demo';

const START: MapPosition = { longitude: -73.98, latitude: 40.75 };
const DIGITS = 4;

export function MapMarkerDrag() {
  const [position, setPosition] = useState(START);
  return (
    <MapDemo {...CITY_VIEW}>
      <MapMarker {...position} draggable onDrag={setPosition}>
        <MarkerContent className="cursor-grab">
          <MarkerDot intent="danger" />
        </MarkerContent>
      </MapMarker>
      <div className="absolute top-2 left-2 rounded-sm border border-border-strong bg-surface-raised px-2 py-1 font-mono text-2xs text-fg">
        {position.latitude.toFixed(DIGITS)}, {position.longitude.toFixed(DIGITS)}
      </div>
    </MapDemo>
  );
}
