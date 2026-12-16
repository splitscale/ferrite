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
import { Button } from "@/registry/ferrite/ui/button";
import { ButtonGroup } from "@/registry/ferrite/ui/button-group";
import { cn } from "@/registry/ferrite/lib/utils";
import "@xyflow/react/dist/base.css";

const GRID_GAP = 16;
const ZOOM_DURATION_MS = 150;

const CANVAS_THEME =
  "bg-surface [--xy-background-color:var(--frte-surface)] [--xy-background-pattern-color:var(--frte-border-strong)] [--xy-edge-stroke:var(--frte-text-muted)] [--xy-edge-stroke-selected:var(--frte-intent-primary)] [--xy-connectionline-stroke:var(--frte-intent-primary)] [--xy-attribution-background-color:transparent] [--xy-selection-background-color:var(--frte-intent-primary-subtle)] [--xy-selection-border:1px_solid_var(--frte-intent-primary)]";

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
    <div data-slot="flow-canvas" className={cn("h-full w-full", CANVAS_THEME, className)}>
      <ReactFlow<NodeType, EdgeType> fitView snapToGrid snapGrid={[GRID_GAP / 2, GRID_GAP / 2]} {...props}>
        <Background variant={BackgroundVariant.Dots} gap={GRID_GAP} size={1} />
        <FlowControls />
        {children}
      </ReactFlow>
    </div>
  );
}
