"use client";

import { Position, type NodeProps } from "@xyflow/react";
import { Check, GitBranch } from "lucide-react";
import { cn } from "@/registry/ferrite/lib/utils";
import { FlowHandle, FlowNode, FlowNodeContent, FlowNodeHeader } from "@/registry/ferrite/components/flow-node";
import type { ConditionNodeType, FlowBranch } from "@/registry/ferrite/lib/types/flow";

function BranchRow({ branch, isMatched }: { branch: FlowBranch; isMatched: boolean }) {
  return (
    <div
      data-slot="condition-branch"
      data-matched={isMatched || undefined}
      className={cn("relative flex h-7 items-center gap-2 px-2 text-body-sm", isMatched && "bg-surface-selected")}
    >
      <span className="shrink-0 font-medium">{branch.label}</span>
      {branch.expression ? <code className="truncate font-mono text-2xs text-fg-muted">{branch.expression}</code> : null}
      {isMatched ? <Check aria-label="Matched" className="ml-auto mr-1 size-3.5 shrink-0 text-primary-text" /> : null}
      <FlowHandle type="source" position={Position.Right} id={branch.id} />
    </div>
  );
}

export function ConditionNode({ data, selected }: NodeProps<ConditionNodeType>) {
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader icon={GitBranch} title={data.label}>
        <FlowHandle type="target" position={Position.Left} />
      </FlowNodeHeader>
      <FlowNodeContent className="px-0 py-1">
        {data.branches.map((branch) => (
          <BranchRow key={branch.id} branch={branch} isMatched={branch.id === data.matchedBranchId} />
        ))}
      </FlowNodeContent>
    </FlowNode>
  );
}
