"use client";

import { Map, MapControls } from "@splitscale/ferrite-map";
import { EarthquakeLayers } from "@/components/heatmap/earthquake-layers";
import { ColorRamp } from "@/components/shared/color-ramp";
import { HEATMAP_RAMP, HEATMAP_VIEW } from "@/lib/constants/heatmap";
import { GLOBE_PROJECTION } from "@/lib/constants/world";

export function Heatmap() {
  return (
    <div className="relative h-dvh">
      <Map {...HEATMAP_VIEW} projection={GLOBE_PROJECTION}>
        <EarthquakeLayers />
        <MapControls />
      </Map>
      <ColorRamp title="Earthquake density" colors={HEATMAP_RAMP} className="absolute top-2 left-2 z-10" />
    </div>
  );
}
