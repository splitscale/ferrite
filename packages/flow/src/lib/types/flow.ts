import type { Edge, EdgeProps, Node, XYPosition } from "@xyflow/react";
import type { FLOW_ANIMATIONS, FLOW_DIRECTIONS, FLOW_LINES, FLOW_PATHS, LOOSE_DOT_TIP_X } from "@/lib/constants/flow";

export type FlowSide = "top" | "right" | "bottom" | "left";

export type FlowPath = (typeof FLOW_PATHS)[number];

export type FlowLine = (typeof FLOW_LINES)[number];

export type FlowStatus = "idle" | "running" | "success" | "warning" | "error";

export type FlowMenuTarget<NodeType extends Node = Node, EdgeType extends Edge = Edge> =
  | { readonly kind: "node"; readonly node: NodeType }
  | { readonly kind: "edge"; readonly edge: EdgeType }
  | { readonly kind: "pane" };

export type FlowDirection = (typeof FLOW_DIRECTIONS)[number];

export type FlowAnimation = (typeof FLOW_ANIMATIONS)[number];

export type FlowConnectIntent = "idle" | "candidate" | "over" | "incompatible";

export type FlowSnapshot = {
  readonly nodes: Node[];
  readonly edges: Edge[];
};

export type FlowFloatingPoints = Pick<
  EdgeProps,
  "sourceX" | "sourceY" | "targetX" | "targetY" | "sourcePosition" | "targetPosition"
>;

export type FlowHistoryAction = "undo" | "redo";

export type FlowDrop = {
  readonly type: string;
  readonly position: XYPosition;
};

export type FlowLooseEnds = {
  readonly start: boolean;
  readonly end: boolean;
};

export type FlowLooseLook = keyof typeof LOOSE_DOT_TIP_X;
