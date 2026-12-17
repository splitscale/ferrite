"use client";

import { useMemo } from "react";
import { Map, MapDots, type MapFillPaint, type MapPosition } from "@splitscale/ferrite-map";
import { CountryMarker } from "@/components/realtime-visitors/country-marker";
import { useGlobeFit, useGlobeFocus, useGlobeHover, useGlobeSpin } from "@/hooks/use-globe-camera";
import { useWorldData } from "@/hooks/use-world-data";
import { GLOBE_START } from "@/lib/constants/realtime-visitors";
import { GLOBE_PROJECTION } from "@/lib/constants/world";
import type { VisitorCountry } from "@/lib/types/realtime-visitors";

function GlobeCamera({ focus }: { focus: MapPosition | undefined }) {
  const isHovered = useGlobeHover();
  useGlobeFit();
  useGlobeFocus({ focus, restLatitude: GLOBE_START[1] });
  useGlobeSpin(!isHovered && !focus);
  return null;
}

export type VisitorGlobeProps = {
  countries: readonly VisitorCountry[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
};

export function VisitorGlobe({ countries, selectedCode, onSelect }: VisitorGlobeProps) {
  const world = useWorldData();
  const paint = useMemo<MapFillPaint>(
    () => ({
      "fill-color": [
        "match",
        ["get", "ISO_A2_EH"],
        selectedCode ?? "",
        "var(--frte-intent-primary)",
        "color-mix(in oklab, var(--frte-text-muted) 60%, var(--frte-surface))",
      ],
    }),
    [selectedCode],
  );

  return (
    <Map
      blank
      projection={GLOBE_PROJECTION}
      center={GLOBE_START}
      zoom={1.5}
      scrollZoom={false}
      doubleClickZoom={false}
      touchZoomRotate={false}
      boxZoom={false}
      keyboard={false}
      dragRotate={false}
      loading={!world}
    >
      {world ? <MapDots data={world} spacing={1.8} size={0.5} paint={paint} /> : null}
      {countries.map((country) => (
        <CountryMarker key={country.code} country={country} selected={country.code === selectedCode} onSelect={onSelect} />
      ))}
      <GlobeCamera focus={countries.find(({ code }) => code === selectedCode)} />
    </Map>
  );
}
