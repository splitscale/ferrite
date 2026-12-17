"use client";

import type { Edge, Node } from "@xyflow/react";
import { useCallback, useState, type MouseEvent } from "react";
import type { FlowMenuTarget } from "@/registry/ferrite/lib/types/flow";

export function useFlowContextMenu<NodeType extends Node = Node, EdgeType extends Edge = Edge>() {
  const [target, setTarget] = useState<FlowMenuTarget<NodeType, EdgeType>>({ kind: "pane" });

  const onNodeContextMenu = useCallback((_event: MouseEvent, node: NodeType) => setTarget({ kind: "node", node }), []);
  const onEdgeContextMenu = useCallback((_event: MouseEvent, edge: EdgeType) => setTarget({ kind: "edge", edge }), []);
  const onPaneContextMenu = useCallback(() => setTarget({ kind: "pane" }), []);

  return [target, { onNodeContextMenu, onEdgeContextMenu, onPaneContextMenu }] as const;
}
