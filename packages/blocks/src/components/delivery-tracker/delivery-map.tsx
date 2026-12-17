"use client";

import { House, Store, Truck } from "lucide-react";
import { Map, MapControls, MapRoute, MarkerContent, MarkerLabel, RouteMarker, RouteProgress } from "@splitscale/ferrite-map";
import { MapPin } from "@/components/shared/map-pin";
import { DELIVERY_PADDING_PX, DELIVERY_PROGRESS, DELIVERY_ROUTE } from "@/lib/constants/delivery-tracker";
import { getBounds } from "@/lib/helpers/map-bounds";

const ROUTE_BOUNDS = getBounds(DELIVERY_ROUTE.coordinates.map(([longitude, latitude]) => ({ longitude, latitude })));
const FIT_OPTIONS = { padding: DELIVERY_PADDING_PX };

export function DeliveryMap({ remainingTime }: { remainingTime: string }) {
  return (
    <Map bounds={ROUTE_BOUNDS} fitBoundsOptions={FIT_OPTIONS}>
      <MapRoute
        coordinates={DELIVERY_ROUTE.coordinates}
        progress={DELIVERY_PROGRESS}
        color="var(--frte-text-muted)"
        interactive={false}
      >
        <RouteProgress color="var(--frte-intent-primary)" />
        <RouteMarker at="start">
          <MarkerContent>
            <MapPin intent="success">
              <Store />
            </MapPin>
          </MarkerContent>
        </RouteMarker>
        <RouteMarker at="end">
          <MarkerContent>
            <MapPin intent="danger">
              <House />
            </MapPin>
          </MarkerContent>
        </RouteMarker>
        <RouteMarker at="progress">
          <MarkerContent>
            <MapPin intent="primary">
              <Truck />
            </MapPin>
            <MarkerLabel className="rounded-xs border border-border-strong bg-surface-raised px-1.5 py-0.5">
              {remainingTime} away
            </MarkerLabel>
          </MarkerContent>
        </RouteMarker>
      </MapRoute>
      <MapControls />
    </Map>
  );
}
