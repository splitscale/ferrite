"use client";

import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { getEdgeGeometry, getEndLabelPoint } from "@/registry/ferrite/lib/helpers/flow-edge";
import type { FlowPath } from "@/registry/ferrite/lib/types/flow";

export const flowEdgeVariants = cva("", {
  variants: {
    line: {
      solid: "",
      dashed: "[stroke-dasharray:6_4]",
      dotted: "[stroke-dasharray:1_4] [stroke-linecap:round]",
    },
    intent: {
      none: "",
      primary: "[--xy-edge-stroke:var(--frte-intent-primary)]",
      success: "[--xy-edge-stroke:var(--frte-intent-success)]",
      warning: "[--xy-edge-stroke:var(--frte-intent-warning)]",
      danger: "[--xy-edge-stroke:var(--frte-intent-danger)]",
    },
  },
  defaultVariants: { line: "solid", intent: "none" },
});

export type FlowEdgeProps = EdgeProps &
  VariantProps<typeof flowEdgeVariants> & {
    path?: FlowPath;
    className?: string;
    children?: ReactNode;
    startLabel?: ReactNode;
    endLabel?: ReactNode;
  };

function FlowEdgeEndLabel({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div
      data-slot="flow-edge-end-label"
      className="nodrag nopan pointer-events-auto absolute text-2xs font-medium text-fg-muted"
      style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}
    >
      {children}
    </div>
  );
}

export function FlowEdge({
  path = "curve",
  line,
  intent,
  className,
  children,
  startLabel,
  endLabel,
  ...edge
}: FlowEdgeProps) {
  const { id, style, markerStart, markerEnd, interactionWidth } = edge;
  const geometry = getEdgeGeometry({ path, points: edge });
  return (
    <>
      <BaseEdge
        id={id}
        path={geometry.path}
        style={style}
        markerStart={markerStart}
        markerEnd={markerEnd}
        interactionWidth={interactionWidth}
        className={cn(flowEdgeVariants({ line, intent }), className)}
      />
      {children || startLabel || endLabel ? (
        <EdgeLabelRenderer>
          {children ? (
            <div
              className="nodrag nopan pointer-events-auto absolute"
              style={{ transform: `translate(-50%, -50%) translate(${geometry.labelX}px, ${geometry.labelY}px)` }}
            >
              {children}
            </div>
          ) : null}
          {startLabel ? (
            <FlowEdgeEndLabel {...getEndLabelPoint({ x: edge.sourceX, y: edge.sourceY, position: edge.sourcePosition })}>
              {startLabel}
            </FlowEdgeEndLabel>
          ) : null}
          {endLabel ? (
            <FlowEdgeEndLabel {...getEndLabelPoint({ x: edge.targetX, y: edge.targetY, position: edge.targetPosition })}>
              {endLabel}
            </FlowEdgeEndLabel>
          ) : null}
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

export function FlowEdgeLabel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-edge-label"
      className={cn(
        "flex h-5 items-center gap-1 rounded-xs border border-border-strong bg-surface-raised px-1.5 text-2xs text-fg",
        className,
      )}
      {...props}
    />
  );
}
