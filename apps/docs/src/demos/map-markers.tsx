'use client';

import { MapMarker, MarkerContent, MarkerLabel, MarkerDot, MarkerPopup, MarkerTooltip } from '@splitscale/ferrite-map';
import { MapDemo } from '@/components/map-demo';
import { CITY_PLACES, CITY_VIEW } from '@/lib/constants/map-demo';

export function MapMarkers() {
  return (
    <MapDemo {...CITY_VIEW}>
      {CITY_PLACES.map(({ name, longitude, latitude }) => (
        <MapMarker key={name} longitude={longitude} latitude={latitude}>
          <MarkerContent>
            <MarkerDot />
            <MarkerLabel position="bottom">{name}</MarkerLabel>
          </MarkerContent>
          <MarkerTooltip>Click for details</MarkerTooltip>
          <MarkerPopup closeButton>
            <p className="font-medium">{name}</p>
            <p className="font-mono text-2xs text-fg-muted">
              {latitude}, {longitude}
            </p>
          </MarkerPopup>
        </MapMarker>
      ))}
    </MapDemo>
  );
}
