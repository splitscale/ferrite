import type { Edge, Node } from "@xyflow/react";

export type FlowSide = "top" | "right" | "bottom" | "left";

export type FlowPath = "curve" | "straight" | "step" | "smooth";

export type FlowStatus = "idle" | "running" | "success" | "warning" | "error";

export type FlowMenuTarget<NodeType extends Node = Node, EdgeType extends Edge = Edge> =
  | { readonly kind: "node"; readonly node: NodeType }
  | { readonly kind: "edge"; readonly edge: EdgeType }
  | { readonly kind: "pane" };

export type FlowDirection = "none" | "forward" | "backward" | "both";
