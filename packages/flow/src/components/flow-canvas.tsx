"use client";

import {
  Background,
  BackgroundVariant,
  Panel,
  ReactFlow,
  useReactFlow,
  type Edge,
  type Node,
  type ReactFlowProps,
} from "@xyflow/react";
import { Maximize, Minus, Plus } from "lucide-react";
import { Button, ButtonGroup, cn } from "@splitscale/ferrite";
import { GRID_DOT_SIZE_PX, GRID_GAP_PX, SNAP_GRID, ZOOM_DURATION_MS } from "@/lib/constants/flow";
import { CANVAS_THEME_CLASS, CURSOR_CLASS, EDGE_UPDATER_CLASS } from "@/lib/constants/flow-styles";
import "@xyflow/react/dist/base.css";

export function FlowControls({ className }: { className?: string }) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  return (
    <Panel position="bottom-left" data-slot="flow-controls" className={className}>
      <ButtonGroup aria-label="Canvas controls">
        <Button size="icon" aria-label="Zoom out" onClick={() => zoomOut({ duration: ZOOM_DURATION_MS })}>
          <Minus />
        </Button>
        <Button size="icon" aria-label="Zoom in" onClick={() => zoomIn({ duration: ZOOM_DURATION_MS })}>
          <Plus />
        </Button>
        <Button size="icon" aria-label="Fit to view" onClick={() => fitView({ duration: ZOOM_DURATION_MS })}>
          <Maximize />
        </Button>
      </ButtonGroup>
    </Panel>
  );
}

export function FlowCanvas<NodeType extends Node = Node, EdgeType extends Edge = Edge>({
  className,
  children,
  ...props
}: ReactFlowProps<NodeType, EdgeType>) {
  return (
    <div data-slot="flow-canvas" className={cn("h-full w-full", CANVAS_THEME_CLASS, CURSOR_CLASS, EDGE_UPDATER_CLASS, className)}>
      <ReactFlow<NodeType, EdgeType> fitView snapToGrid snapGrid={SNAP_GRID} {...props}>
        <Background variant={BackgroundVariant.Dots} gap={GRID_GAP_PX} size={GRID_DOT_SIZE_PX} />
        <FlowControls />
        {children}
      </ReactFlow>
    </div>
  );
}
