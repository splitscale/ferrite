import type { LucideIcon } from "lucide-react";
import type { Node } from "@xyflow/react";

export type FlowStatus = "idle" | "running" | "success" | "warning" | "error";

export type ApprovalDecision = "approved" | "rejected";

export interface FlowMetric {
  readonly label: string;
  readonly value: string;
}

export interface FlowBranch {
  readonly id: string;
  readonly label: string;
  readonly expression?: string;
}

export interface FlowColumn {
  readonly name: string;
  readonly type: string;
  readonly key?: "primary" | "foreign";
}

export type TriggerNodeType = Node<
  {
    label: string;
    description?: string;
    icon?: LucideIcon;
    lastRun?: string;
    isActive?: boolean;
  },
  "trigger"
>;

export type ActionNodeType = Node<
  {
    label: string;
    description?: string;
    icon?: LucideIcon;
    status?: FlowStatus;
    metrics?: readonly FlowMetric[];
  },
  "action"
>;

export type ConditionNodeType = Node<
  {
    label: string;
    branches: readonly FlowBranch[];
    matchedBranchId?: string;
  },
  "condition"
>;

export type ApprovalNodeType = Node<
  {
    label: string;
    assignee: string;
    description?: string;
    due?: string;
    isReady?: boolean;
    decision?: ApprovalDecision;
    onDecide?: (decision: ApprovalDecision) => void;
  },
  "approval"
>;

export type TableNodeType = Node<
  {
    name: string;
    schema?: string;
    rowCount?: string;
    columns: readonly FlowColumn[];
  },
  "table"
>;
