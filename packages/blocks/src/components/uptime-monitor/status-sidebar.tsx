import { Stat, StatList } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { EDGE_STATUS_META } from "@/lib/constants/uptime-monitor";
import { formatLatency, formatUptime, getNetworkSummary } from "@/lib/helpers/uptime-monitor";
import type { EdgeNode } from "@/lib/types/uptime-monitor";

export function StatusSidebar({ nodes }: { nodes: readonly EdgeNode[] }) {
  const { status, operational, averageUptime } = getNetworkSummary(nodes);
  const { intent, summary } = EDGE_STATUS_META[status];

  return (
    <aside className="flex shrink-0 flex-col border-border bg-surface-raised text-fg max-md:h-1/2 max-md:border-t md:w-60 md:border-r">
      <div className="flex flex-col gap-3 border-b border-border p-3">
        <div>
          <h2 className="text-body-lg font-medium">Edge network</h2>
          <p className="flex items-center gap-1.5 text-body-sm text-fg-muted">
            <StatusDot intent={intent} />
            {summary}
          </p>
        </div>
        <StatList>
          <Stat label="Uptime">{formatUptime(averageUptime)}</Stat>
          <Stat label="Edges up">
            {operational}
            <span className="font-normal text-fg-muted">/{nodes.length}</span>
          </Stat>
        </StatList>
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
        {nodes.map((node) => (
          <li key={node.id} className="flex items-center gap-2 px-3 py-1.5">
            <StatusDot intent={EDGE_STATUS_META[node.status].intent} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body">{node.city}</p>
              <p className="truncate text-2xs text-fg-muted">{node.region}</p>
            </div>
            <div className="flex flex-col items-end font-mono text-2xs tabular-nums">
              <span className="text-fg-muted uppercase">{node.id}</span>
              <span>{formatLatency(node)}</span>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
