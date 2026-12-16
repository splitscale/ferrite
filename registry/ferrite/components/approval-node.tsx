"use client";

import { Position, type NodeProps } from "@xyflow/react";
import { Check, UserCheck, X } from "lucide-react";
import { Badge } from "@/registry/ferrite/ui/badge";
import { Button } from "@/registry/ferrite/ui/button";
import { FlowHandle, FlowNode, FlowNodeContent, FlowNodeFooter, FlowNodeHeader } from "@/registry/ferrite/components/flow-node";
import type { ApprovalDecision, ApprovalNodeType } from "@/registry/ferrite/lib/types/flow";

function DecisionBadge({ decision }: { decision: ApprovalDecision }) {
  const isApproved = decision === "approved";
  const Icon = isApproved ? Check : X;
  return (
    <Badge variant="ghost" intent={isApproved ? "success" : "danger"}>
      <Icon aria-hidden="true" />
      {isApproved ? "Approved" : "Rejected"}
    </Badge>
  );
}

export function ApprovalNode({ data, selected }: NodeProps<ApprovalNodeType>) {
  const { label, assignee, description, due, isReady = true, decision, onDecide } = data;
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader icon={UserCheck} title={label} description={assignee}>
        {decision ? <DecisionBadge decision={decision} /> : null}
        <FlowHandle type="target" position={Position.Left} />
        <FlowHandle type="source" position={Position.Right} />
      </FlowNodeHeader>
      {description || due ? (
        <FlowNodeContent className="flex flex-col gap-1 text-body-sm">
          {description ? <p>{description}</p> : null}
          {due ? <p className="text-fg-muted">Due {due}</p> : null}
        </FlowNodeContent>
      ) : null}
      {decision ? null : (
        <FlowNodeFooter>
          <Button size="sm" intent="primary" className="flex-1" disabled={!isReady} onClick={() => onDecide?.("approved")}>
            Approve
          </Button>
          <Button size="sm" variant="outline" className="flex-1" disabled={!isReady} onClick={() => onDecide?.("rejected")}>
            Reject
          </Button>
        </FlowNodeFooter>
      )}
    </FlowNode>
  );
}
