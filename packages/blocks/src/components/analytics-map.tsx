"use client";

import { Map, MapControls, MapGeoJSON, MapMarker, MarkerContent, MarkerTooltip } from "@splitscale/ferrite-map";
import { BreakdownCard } from "@/components/analytics-map/breakdown-card";
import { OverviewCard } from "@/components/analytics-map/overview-card";
import { MapBubble } from "@/components/shared/map-bubble";
import {
  ANALYTICS_CITIES,
  ANALYTICS_VIEW,
  BROWSERS,
  BUBBLE_PX_PER_USER,
  COUNTRIES,
  REFERRERS,
  VISITED_PAGES,
} from "@/lib/constants/analytics-map";
import { WORLD_GEOJSON_URL } from "@/lib/constants/world";

export function AnalyticsMap() {
  return (
    <div className="min-h-dvh bg-surface text-fg">
      <div className="relative h-[38rem] border-b border-border">
        <Map {...ANALYTICS_VIEW} scrollZoom={false} dragRotate={false} pitchWithRotate={false} renderWorldCopies blank>
          <MapGeoJSON data={WORLD_GEOJSON_URL} linePaint={false} />
          <MapControls className="bottom-2" />
          {ANALYTICS_CITIES.map(({ city, users, longitude, latitude }) => (
            <MapMarker key={city} longitude={longitude} latitude={latitude}>
              <MarkerContent>
                <MapBubble size={users * BUBBLE_PX_PER_USER} />
              </MarkerContent>
              <MarkerTooltip offset={20}>
                <p className="font-medium">{city}</p>
                <p className="text-fg-muted">{users} active users</p>
              </MarkerTooltip>
            </MapMarker>
          ))}
        </Map>
        <OverviewCard className="absolute top-2 left-2 z-10 w-60" />
      </div>
      <div className="grid gap-2 p-2 md:grid-cols-2 xl:grid-cols-4">
        <BreakdownCard title="Visited pages" label="Page" rows={VISITED_PAGES} />
        <BreakdownCard title="Referrers" label="Source" rows={REFERRERS} />
        <BreakdownCard title="Countries" label="Country" rows={COUNTRIES} />
        <BreakdownCard title="Browsers" label="Browser" rows={BROWSERS} />
      </div>
    </div>
  );
}
