'use client';

import { MapClusterLayer, MapControls, MapPopup, type MapPointEvent } from '@splitscale/ferrite-map';
import { useState } from 'react';
import { MapDemo } from '@/components/map-demo';
import { WORLD_VIEW } from '@/lib/constants/map-demo';

type Quake = { mag: number; id: string };

const QUAKES_URL = 'https://maplibre.org/maplibre-gl-js/docs/assets/earthquakes.geojson';

export function MapCluster() {
  const [quake, setQuake] = useState<MapPointEvent<Quake> | null>(null);
  return (
    <MapDemo {...WORLD_VIEW}>
      <MapClusterLayer<Quake> data={QUAKES_URL} onPointClick={setQuake} />
      {quake ? (
        <MapPopup
          key={quake.feature.properties.id}
          longitude={quake.coordinates[0]}
          latitude={quake.coordinates[1]}
          closeButton
          onClose={() => setQuake(null)}
        >
          Magnitude {quake.feature.properties.mag}
        </MapPopup>
      ) : null}
      <MapControls />
    </MapDemo>
  );
}
