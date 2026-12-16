"use client";

import { Position, type NodeProps } from "@xyflow/react";
import { Cog } from "lucide-react";
import { FlowHandle, FlowNode, FlowNodeContent, FlowNodeHeader, FlowNodeStatus } from "@/registry/ferrite/components/flow-node";
import type { ActionNodeType } from "@/registry/ferrite/lib/types/flow";

export function ActionNode({ data, selected }: NodeProps<ActionNodeType>) {
  const { label, description, icon = Cog, status = "idle", metrics = [] } = data;
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader icon={icon} title={label} description={description}>
        <FlowNodeStatus status={status} />
        <FlowHandle type="target" position={Position.Left} />
        <FlowHandle type="source" position={Position.Right} />
      </FlowNodeHeader>
      {metrics.length > 0 ? (
        <FlowNodeContent>
          <dl className="flex flex-col gap-1 text-body-sm">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex justify-between gap-2">
                <dt className="text-fg-muted">{metric.label}</dt>
                <dd className="tabular-nums">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </FlowNodeContent>
      ) : null}
    </FlowNode>
  );
}
