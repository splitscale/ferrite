import type { Edge, EdgeProps, HandleType, Node, Position, XYPosition } from "@xyflow/react";
import type { FLOW_ANIMATIONS, FLOW_DIRECTIONS, FLOW_LINES, FLOW_PATHS } from "@/lib/constants/flow";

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

export type FlowArrows = {
  readonly start: boolean;
  readonly end: boolean;
};

export type FlowRect = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export type FlowRouteEnd = {
  readonly point: XYPosition;
  readonly rect: FlowRect;
  readonly side: Position | null;
};

export type FlowLooseEnds = Readonly<Record<HandleType, boolean>>;
