"use client";

import { Map, MapControls, MapGeoJSON } from "@splitscale/ferrite-map";
import { EdgeNodeMarker } from "@/components/uptime-monitor/edge-node-marker";
import { StatusSidebar } from "@/components/uptime-monitor/status-sidebar";
import { EDGE_NODES, UPTIME_VIEW } from "@/lib/constants/uptime-monitor";
import { WORLD_GEOJSON_URL } from "@/lib/constants/world";

export function UptimeMonitor() {
  return (
    <div className="flex h-dvh flex-col-reverse bg-surface md:flex-row">
      <StatusSidebar nodes={EDGE_NODES} />
      <div className="min-h-0 min-w-0 flex-1">
        <Map {...UPTIME_VIEW} scrollZoom={false} dragRotate={false} pitchWithRotate={false} blank>
          <MapGeoJSON data={WORLD_GEOJSON_URL} linePaint={false} />
          {EDGE_NODES.map((node) => (
            <EdgeNodeMarker key={node.id} node={node} />
          ))}
          <MapControls className="bottom-2" />
        </Map>
      </div>
    </div>
  );
}
