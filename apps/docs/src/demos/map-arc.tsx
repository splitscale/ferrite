'use client';

import { MapArc, MapMarker, MapPopup, MarkerContent, MarkerDot, MarkerLabel, type MapArcDatum, type MapArcEvent, type MapLinePaint } from '@splitscale/ferrite-map';
import { useState } from 'react';
import { MapDemo } from '@/components/map-demo';

type Lane = MapArcDatum & { name: string; volume: string; mode: 'air' | 'sea' };

const PORTS = {
  Shanghai: [121.4737, 31.2304],
  'Los Angeles': [-118.2437, 34.0522],
  Singapore: [103.8198, 1.3521],
  Rotterdam: [4.4777, 51.9244],
  Dubai: [55.2708, 25.2048],
  'New York': [-74.006, 40.7128],
} satisfies Record<string, [number, number]>;

const PACIFIC_CENTER: [number, number] = [84, 25];

const LANES: Lane[] = [
  { id: 'sha-lax', name: 'Shanghai to Los Angeles', from: PORTS.Shanghai, to: PORTS['Los Angeles'], volume: '24.8k TEU', mode: 'sea' },
  { id: 'sin-rtm', name: 'Singapore to Rotterdam', from: PORTS.Singapore, to: PORTS.Rotterdam, volume: '9.4k TEU', mode: 'sea' },
  { id: 'dxb-jfk', name: 'Dubai to New York', from: PORTS.Dubai, to: PORTS['New York'], volume: '980 tons', mode: 'air' },
];

const ARC_PAINT = {
  'line-color': ['match', ['get', 'mode'], 'air', 'var(--frte-intent-warning)', 'var(--frte-intent-primary)'],
} as MapLinePaint;
const ARC_HOVER_PAINT = { 'line-width': 6 };

export function MapArcDemo() {
  const [hovered, setHovered] = useState<MapArcEvent<Lane> | null>(null);
  return (
    <MapDemo center={PACIFIC_CENTER} zoom={0.3} renderWorldCopies>
      <MapArc<Lane> data={LANES} paint={ARC_PAINT} hoverPaint={ARC_HOVER_PAINT} onHover={setHovered} />
      {Object.entries(PORTS).map(([name, [longitude, latitude]]) => (
        <MapMarker key={name} longitude={longitude} latitude={latitude}>
          <MarkerContent>
            <MarkerDot className="size-2.5" intent="none" />
            <MarkerLabel>{name}</MarkerLabel>
          </MarkerContent>
        </MapMarker>
      ))}
      {hovered ? (
        <MapPopup longitude={hovered.longitude} latitude={hovered.latitude} closeOnClick={false} className="pointer-events-none px-2 py-1">
          <p className="font-medium">{hovered.arc.name}</p>
          <p className="text-fg-muted">{hovered.arc.volume}</p>
        </MapPopup>
      ) : null}
    </MapDemo>
  );
}
