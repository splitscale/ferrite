import { MapMarker, MarkerContent, MarkerDot, MarkerTooltip } from "@splitscale/ferrite-map";
import { StatusDot } from "@/components/shared/status-dot";
import { EDGE_STATUS_META } from "@/lib/constants/uptime-monitor";
import { formatLatency, formatUptime } from "@/lib/helpers/uptime-monitor";
import type { EdgeNode } from "@/lib/types/uptime-monitor";

export function EdgeNodeMarker({ node }: { node: EdgeNode }) {
  const { intent } = EDGE_STATUS_META[node.status];
  return (
    <MapMarker longitude={node.longitude} latitude={node.latitude}>
      <MarkerContent>
        <MarkerDot intent={intent} />
      </MarkerContent>
      <MarkerTooltip offset={10} className="min-w-36">
        <p className="flex items-center gap-1.5">
          <StatusDot intent={intent} />
          <span className="flex-1 font-medium">{node.city}</span>
          <span className="font-mono text-2xs text-fg-muted uppercase">{node.id}</span>
        </p>
        <p className="mt-1 flex justify-between gap-3 text-fg-muted tabular-nums">
          <span>{formatLatency(node)}</span>
          <span>{formatUptime(node.uptime)}</span>
        </p>
      </MarkerTooltip>
    </MapMarker>
  );
}
