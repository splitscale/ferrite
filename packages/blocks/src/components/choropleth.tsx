"use client";

import { useMemo, useState } from "react";
import { Map, MapControls, MapGeoJSON, MapPopup, type MapGeoJSONEvent } from "@splitscale/ferrite-map";
import { ColorRamp } from "@/components/shared/color-ramp";
import { useWorldData } from "@/hooks/use-world-data";
import { CHOROPLETH_RAMP, CHOROPLETH_VIEW } from "@/lib/constants/choropleth";
import { COUNTRY_PAINT, toCountryVisitors, type CountryVisitors } from "@/lib/helpers/choropleth";

export function Choropleth() {
  const world = useWorldData();
  const countries = useMemo(() => (world ? toCountryVisitors(world) : null), [world]);
  const [hovered, setHovered] = useState<MapGeoJSONEvent<CountryVisitors> | null>(null);
  const country = hovered?.feature.properties;

  return (
    <div className="relative h-dvh">
      <Map {...CHOROPLETH_VIEW} scrollZoom={false} dragRotate={false} pitchWithRotate={false} loading={!countries} blank>
        {countries ? (
          <MapGeoJSON<CountryVisitors>
            data={countries}
            promoteId="NAME_LONG"
            fillPaint={COUNTRY_PAINT}
            interactive
            onHover={setHovered}
          />
        ) : null}
        {hovered && country && country.visitors > 0 ? (
          <MapPopup
            key={country.NAME_LONG}
            longitude={hovered.longitude}
            latitude={hovered.latitude}
            closeOnClick={false}
            className="pointer-events-none px-2 py-1"
          >
            <p className="font-medium">{country.NAME_LONG}</p>
            <p className="text-fg-muted tabular-nums">{country.visitors} visitors</p>
          </MapPopup>
        ) : null}
        <MapControls className="bottom-2" />
      </Map>
      <ColorRamp title="Visitors by country" colors={CHOROPLETH_RAMP} className="absolute bottom-2 left-2 z-10" />
    </div>
  );
}
