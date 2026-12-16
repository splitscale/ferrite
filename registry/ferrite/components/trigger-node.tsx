"use client";

import { Position, type NodeProps } from "@xyflow/react";
import { Zap } from "lucide-react";
import { Badge } from "@/registry/ferrite/ui/badge";
import { FlowHandle, FlowNode, FlowNodeContent, FlowNodeHeader } from "@/registry/ferrite/components/flow-node";
import type { TriggerNodeType } from "@/registry/ferrite/lib/types/flow";

export function TriggerNode({ data, selected }: NodeProps<TriggerNodeType>) {
  const { label, description, icon = Zap, lastRun, isActive = true } = data;
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader icon={icon} title={label} description={description}>
        <Badge variant="ghost" intent={isActive ? "success" : "none"}>
          {isActive ? "On" : "Off"}
        </Badge>
        <FlowHandle type="source" position={Position.Right} />
      </FlowNodeHeader>
      {lastRun ? (
        <FlowNodeContent className="flex justify-between text-body-sm">
          <span className="text-fg-muted">Last run</span>
          <span className="tabular-nums">{lastRun}</span>
        </FlowNodeContent>
      ) : null}
    </FlowNode>
  );
}
