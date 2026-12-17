'use client';

import { Slider } from '@splitscale/ferrite';
import { MapRoute, MarkerContent, MarkerDot, MarkerLabel, RouteMarker, RouteProgress } from '@splitscale/ferrite-map';
import { useState } from 'react';
import { MapDemo } from '@/components/map-demo';
import { FERRY_ROUTE } from '@/lib/constants/map-demo';

const START_PERCENT = 45;

export function MapRouteDemo() {
  const [percent, setPercent] = useState(START_PERCENT);
  return (
    <MapDemo center={[-74.043, 40.672]} zoom={11.4}>
      <MapRoute coordinates={FERRY_ROUTE} progress={percent / 100} color="var(--frte-text-muted)" dashArray={[0.5, 1.5]}>
        <RouteProgress color="var(--frte-intent-primary)" />
        <RouteMarker at="start">
          <MarkerContent>
            <MarkerDot intent="none" />
            <MarkerLabel>Manhattan</MarkerLabel>
          </MarkerContent>
        </RouteMarker>
        <RouteMarker at="progress">
          <MarkerContent>
            <MarkerDot />
            <MarkerLabel className="rounded-xs border border-border-strong bg-surface-raised px-1 tabular-nums">{percent}%</MarkerLabel>
          </MarkerContent>
        </RouteMarker>
        <RouteMarker at="end">
          <MarkerContent>
            <MarkerDot intent="success" />
            <MarkerLabel position="bottom">Staten Island</MarkerLabel>
          </MarkerContent>
        </RouteMarker>
      </MapRoute>
      <div className="absolute top-2 left-2 w-56 rounded-sm border border-border-strong bg-surface-raised p-3">
        <Slider aria-label="Progress" value={percent} onValueChange={(value) => setPercent(Number(value))} />
      </div>
    </MapDemo>
  );
}
