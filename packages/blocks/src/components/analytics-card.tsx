"use client";

import { TrendingUp } from "lucide-react";
import { Badge, Card, CardAction, CardDescription, CardHeader, CardTitle } from "@splitscale/ferrite";
import { Map, MapGeoJSON, MapMarker, MarkerContent } from "@splitscale/ferrite-map";
import { MapBubble } from "@/components/shared/map-bubble";
import { CARD_CENTER, VISITOR_CITIES, VISITOR_GROWTH, VISITOR_TOTAL } from "@/lib/constants/analytics-card";
import { WORLD_GEOJSON_URL } from "@/lib/constants/world";
import { getBubbleSize } from "@/lib/helpers/bubble-size";

export function AnalyticsCard() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface p-4">
      <Card className="w-full max-w-md gap-0 overflow-hidden pb-0">
        <CardHeader className="border-b border-border pb-[var(--frte-panel-padding)]">
          <CardDescription>Visitors</CardDescription>
          <CardTitle className="text-heading font-semibold tabular-nums">{VISITOR_TOTAL}</CardTitle>
          <CardAction>
            <Badge variant="outline" intent="success">
              <TrendingUp />
              {VISITOR_GROWTH} growth
            </Badge>
          </CardAction>
        </CardHeader>
        <div className="aspect-video">
          <Map center={CARD_CENTER} interactive={false} blank>
            <MapGeoJSON data={WORLD_GEOJSON_URL} linePaint={false} />
            {VISITOR_CITIES.map(({ city, visitors, longitude, latitude }) => (
              <MapMarker key={city} longitude={longitude} latitude={latitude}>
                <MarkerContent className="cursor-default">
                  <MapBubble size={getBubbleSize(visitors)} />
                </MarkerContent>
              </MapMarker>
            ))}
          </Map>
        </div>
      </Card>
    </div>
  );
}
