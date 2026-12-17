"use client";

import { BaseEdge, EdgeLabelRenderer, useInternalNode, type ConnectionLineComponentProps, type EdgeProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn, type Intent } from "@splitscale/ferrite";
import {
  ARROW_PATH,
  ARROW_SIZE_PX,
  ARROW_TIP,
  ARROW_VIEW_BOX,
  DASH_CYCLE_PX,
  DASH_DURATION,
  DIRECTION_MARKERS,
  DOT_COUNT,
  DOT_DURATION_S,
  DOT_RADIUS_PX,
  FLOW_EDGE_DEFAULTS,
} from "@/lib/constants/flow";
import {
  getConnectionLinePoints,
  getEdgeGeometry,
  getEndLabelPoint,
  getFloatingEdgePoints,
  getFloatingNode,
  getMarkerId,
} from "@/lib/helpers/flow-edge";
import type { FlowAnimation, FlowDirection, FlowLine, FlowPath } from "@/lib/types/flow";

export const flowEdgeVariants = cva("", {
  variants: {
    line: {
      solid: "",
      dashed: "[stroke-dasharray:6_4]",
      dotted: "[stroke-dasharray:1_4] [stroke-linecap:round]",
    } satisfies Record<FlowLine, string>,
    intent: {
      none: "",
      primary: "[--xy-edge-stroke:var(--frte-intent-primary)]",
      success: "[--xy-edge-stroke:var(--frte-intent-success)]",
      warning: "[--xy-edge-stroke:var(--frte-intent-warning)]",
      danger: "[--xy-edge-stroke:var(--frte-intent-danger)]",
    } satisfies Record<Intent, string>,
  },
  defaultVariants: { line: FLOW_EDGE_DEFAULTS.line, intent: FLOW_EDGE_DEFAULTS.intent },
});

export type FlowEdgeProps = EdgeProps &
  VariantProps<typeof flowEdgeVariants> & {
    path?: FlowPath;
    direction?: FlowDirection;
    animation?: FlowAnimation;
    className?: string;
    children?: ReactNode;
    startLabel?: ReactNode;
    endLabel?: ReactNode;
  };

export type FlowEdgeStyle = Pick<FlowEdgeProps, "direction" | "path" | "line" | "intent" | "animation">;

const MOVING_STROKE =
  "fill-none [stroke:var(--xy-edge-stroke)] [stroke-width:calc(var(--xy-edge-stroke-width,1)*1.5)] [.selected_&]:[stroke:var(--xy-edge-stroke-selected)] motion-reduce:hidden";

function FlowEdgeDash({ path }: { path: string }) {
  return (
    <path data-slot="flow-edge-dash" d={path} className={cn(MOVING_STROKE, "pointer-events-none [stroke-dasharray:4_8]")}>
      <animate attributeName="stroke-dashoffset" from={DASH_CYCLE_PX} to={0} dur={DASH_DURATION} repeatCount="indefinite" />
    </path>
  );
}

function FlowEdgeDots({ path }: { path: string }) {
  return Array.from({ length: DOT_COUNT }, (_, index) => (
    <circle
      key={index}
      data-slot="flow-edge-dot"
      r={DOT_RADIUS_PX}
      className="pointer-events-none [fill:var(--xy-edge-stroke)] [.selected_&]:[fill:var(--xy-edge-stroke-selected)] motion-reduce:hidden"
    >
      <animateMotion
        dur={`${DOT_DURATION_S}s`}
        begin={`${(-index * DOT_DURATION_S) / DOT_COUNT}s`}
        repeatCount="indefinite"
        path={path}
      />
    </circle>
  ));
}

function FlowEdgeArrow({ id }: { id: string }) {
  return (
    <marker
      id={id}
      viewBox={ARROW_VIEW_BOX}
      refX={ARROW_TIP.x}
      refY={ARROW_TIP.y}
      markerWidth={ARROW_SIZE_PX}
      markerHeight={ARROW_SIZE_PX}
      markerUnits="userSpaceOnUse"
      orient="auto-start-reverse"
    >
      <path
        d={ARROW_PATH}
        className="[fill:var(--xy-edge-stroke)] [.selected_&]:[fill:var(--xy-edge-stroke-selected)]"
      />
    </marker>
  );
}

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
  path = FLOW_EDGE_DEFAULTS.path,
  direction = FLOW_EDGE_DEFAULTS.direction,
  animation = FLOW_EDGE_DEFAULTS.animation,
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
  const markerId = getMarkerId(useId());
  const arrows = DIRECTION_MARKERS[direction];
  return (
    <g data-slot="flow-edge" data-direction={direction} data-animation={animation} className={flowEdgeVariants({ intent })}>
      {arrows.start || arrows.end ? (
        <defs>
          <FlowEdgeArrow id={markerId} />
        </defs>
      ) : null}
      <BaseEdge
        id={id}
        path={geometry.path}
        style={style}
        markerStart={arrows.start ? `url(#${markerId})` : markerStart}
        markerEnd={arrows.end ? `url(#${markerId})` : markerEnd}
        interactionWidth={interactionWidth}
        className={cn(
          flowEdgeVariants({ line }),
          animation !== "none" && "motion-safe:[stroke-opacity:0.35]",
          className,
        )}
      />
      {animation === "dash" ? <FlowEdgeDash path={geometry.path} /> : null}
      {animation === "dot" ? <FlowEdgeDots path={geometry.path} /> : null}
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
    </g>
  );
}

export function FlowFloatingEdge({ source, target, ...props }: FlowEdgeProps) {
  const sourceNode = getFloatingNode(useInternalNode(source));
  const targetNode = getFloatingNode(useInternalNode(target));
  if (!sourceNode || !targetNode) return null;
  const points = getFloatingEdgePoints({ source: sourceNode, target: targetNode });
  return <FlowEdge {...props} source={source} target={target} {...points} />;
}

export type FlowConnectionLineProps = ConnectionLineComponentProps & { edgeStyle?: FlowEdgeStyle };

export function FlowConnectionLine({
  fromX,
  fromY,
  toX,
  toY,
  fromPosition,
  toPosition,
  fromHandle,
  edgeStyle = {},
}: FlowConnectionLineProps) {
  const {
    path = FLOW_EDGE_DEFAULTS.path,
    direction = FLOW_EDGE_DEFAULTS.direction,
    animation = FLOW_EDGE_DEFAULTS.animation,
    line,
    intent,
  } = edgeStyle;
  const markerId = getMarkerId(useId());
  const arrows = DIRECTION_MARKERS[direction];
  const geometry = getEdgeGeometry({
    path,
    points: getConnectionLinePoints({
      from: { x: fromX, y: fromY, position: fromPosition },
      to: { x: toX, y: toY, position: toPosition },
      fromType: fromHandle.type,
    }),
  });
  return (
    <g data-slot="flow-connection-line" className={flowEdgeVariants({ intent })}>
      {arrows.start || arrows.end ? (
        <defs>
          <FlowEdgeArrow id={markerId} />
        </defs>
      ) : null}
      <path
        d={geometry.path}
        fill="none"
        markerStart={arrows.start ? `url(#${markerId})` : undefined}
        markerEnd={arrows.end ? `url(#${markerId})` : undefined}
        className={cn(
          "react-flow__edge-path",
          flowEdgeVariants({ line }),
          animation !== "none" && "motion-safe:[stroke-opacity:0.35]",
        )}
      />
      {animation === "dash" ? <FlowEdgeDash path={geometry.path} /> : null}
      {animation === "dot" ? <FlowEdgeDots path={geometry.path} /> : null}
    </g>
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
