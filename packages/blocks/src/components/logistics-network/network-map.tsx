"use client";

import { useMemo } from "react";
import {
  Map,
  MapArc,
  MapControls,
  MapMarker,
  MarkerContent,
  MarkerDot,
  MarkerTooltip,
} from "@splitscale/ferrite-map";
import { NetworkLegend } from "@/components/logistics-network/network-legend";
import { HUB_REGIONS, HUBS, NETWORK_PADDING } from "@/lib/constants/logistics-network";
import { GLOBE_PROJECTION } from "@/lib/constants/world";
import { ROUTE_PAINT, toRouteArcs } from "@/lib/helpers/logistics-network";
import { getBounds } from "@/lib/helpers/map-bounds";
import type { LogisticsHub, LogisticsRoute } from "@/lib/types/logistics-network";

const NETWORK_BOUNDS = getBounds(HUBS);
const FIT_OPTIONS = { padding: NETWORK_PADDING };

export type NetworkMapProps = { hubs: readonly LogisticsHub[]; routes: readonly LogisticsRoute[] };

export function NetworkMap({ hubs, routes }: NetworkMapProps) {
  const arcs = useMemo(() => toRouteArcs({ hubs, routes }), [hubs, routes]);

  return (
    <div className="relative h-svh">
      <NetworkLegend />
      <Map bounds={NETWORK_BOUNDS} fitBoundsOptions={FIT_OPTIONS} projection={GLOBE_PROJECTION}>
        <MapControls />
        <MapArc data={arcs} curvature={0.3} paint={ROUTE_PAINT} interactive={false} />
        {hubs.map(({ id, city, shipments, region, longitude, latitude }) => (
          <MapMarker key={id} longitude={longitude} latitude={latitude}>
            <MarkerContent>
              <MarkerDot intent="none" />
            </MarkerContent>
            <MarkerTooltip>
              <p className="font-medium">{city}</p>
              <p className="text-fg-muted">
                {shipments.toLocaleString("en-US")} shipments, {HUB_REGIONS[region]}
              </p>
            </MarkerTooltip>
          </MapMarker>
        ))}
      </Map>
    </div>
  );
}
