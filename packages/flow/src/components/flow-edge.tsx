"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  useInternalNode,
  type BaseEdgeProps,
  type ConnectionLineComponentProps,
  type EdgeProps,
  type HandleType,
  type XYPosition,
} from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn, type Intent } from "@splitscale/ferrite";
import {
  ARROW_PATH,
  ARROW_SIZE_PX,
  ARROW_TIP,
  DASH_CYCLE_PX,
  DASH_DURATION,
  DIRECTION_MARKERS,
  DOT_COUNT,
  DOT_DURATION_S,
  DOT_RADIUS_PX,
  FLOW_EDGE_DEFAULTS,
  GRIP_HIT_RADIUS_PX,
  GRIP_RADIUS_PX,
  NO_INTERACTION_WIDTH,
  UNIT_VIEW_BOX,
} from "@/lib/constants/flow";
import { EDGE_FILL_CLASS, GRIP_CLASS, MOVING_STROKE_CLASS } from "@/lib/constants/flow-styles";
import {
  getAttachPoint,
  getConnectionLinePoints,
  getEdgeGeometry,
  getEndLabelPoint,
  getFloatingEdgePoints,
  getFloatingNode,
  getMarkerId,
  getRouteEnd,
} from "@/lib/helpers/flow-edge";
import { pickUpEdgeEnd } from "@/lib/helpers/flow-handle";
import { getLooseEnds } from "@/lib/helpers/flow-parking";
import type { FlowAnimation, FlowDirection, FlowFloatingPoints, FlowLine, FlowLooseEnds, FlowPath } from "@/lib/types/flow";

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

function FlowEdgeDash({ path }: { path: string }) {
  return (
    <path data-slot="flow-edge-dash" d={path} className={cn(MOVING_STROKE_CLASS, "pointer-events-none [stroke-dasharray:4_8]")}>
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
      className={cn(EDGE_FILL_CLASS, "pointer-events-none motion-reduce:hidden")}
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
      viewBox={UNIT_VIEW_BOX}
      refX={ARROW_TIP.x}
      refY={ARROW_TIP.y}
      markerWidth={ARROW_SIZE_PX}
      markerHeight={ARROW_SIZE_PX}
      markerUnits="userSpaceOnUse"
      orient="auto-start-reverse"
    >
      <path
        d={ARROW_PATH}
        className={EDGE_FILL_CLASS}
      />
    </marker>
  );
}

type FlowEdgeGripProps = XYPosition & {
  edgeId?: string;
  end: HandleType;
  visible: boolean;
  snapped: boolean;
};

function FlowEdgeGrip({ edgeId, end, x, y, visible, snapped }: FlowEdgeGripProps) {
  return (
    <g data-slot="flow-edge-grip" data-end={end} data-visible={visible ? "" : undefined} data-snapped={snapped ? "" : undefined} className={GRIP_CLASS}>
      <circle
        cx={x}
        cy={y}
        r={GRIP_HIT_RADIUS_PX}
        className="pointer-events-auto cursor-default fill-transparent"
        onMouseDown={(event) => {
          if (edgeId) pickUpEdgeEnd({ event, edgeId, end });
        }}
      />
      {visible ? <circle cx={x} cy={y} r={GRIP_RADIUS_PX} className={cn("pointer-events-none stroke-surface", snapped ? "fill-success" : "fill-primary")} /> : null}
    </g>
  );
}

type FlowEdgeLabelAnchorProps = ComponentProps<"div"> & { x: number; y: number };

function FlowEdgeLabelAnchor({ x, y, className, ...props }: FlowEdgeLabelAnchorProps) {
  return (
    <div
      className={cn("nodrag nopan pointer-events-auto absolute", className)}
      style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}
      {...props}
    />
  );
}

function FlowEdgeEndLabel({
  x,
  y,
  position,
  children,
}: {
  x: number;
  y: number;
  position: EdgeProps["sourcePosition"];
  children: ReactNode;
}) {
  return (
    <FlowEdgeLabelAnchor
      data-slot="flow-edge-end-label"
      className="text-2xs font-medium text-fg-muted"
      {...getEndLabelPoint({ x, y, position })}
    >
      {children}
    </FlowEdgeLabelAnchor>
  );
}

type FlowEdgeShapeProps = Omit<FlowEdgeStyle, "path"> &
  Pick<BaseEdgeProps, "id" | "style" | "markerStart" | "markerEnd" | "interactionWidth"> & {
    slot: string;
    d: string;
    points: FlowFloatingPoints;
    selected?: boolean;
    loose?: FlowLooseEnds;
    snappedEnd?: HandleType;
    className?: string;
    children?: ReactNode;
  };

function FlowEdgeShape({
  slot,
  d,
  points,
  selected = false,
  loose,
  snappedEnd,
  direction = FLOW_EDGE_DEFAULTS.direction,
  animation = FLOW_EDGE_DEFAULTS.animation,
  line,
  intent,
  className,
  markerStart,
  markerEnd,
  children,
  ...base
}: FlowEdgeShapeProps) {
  const markerId = getMarkerId(useId());
  const arrows = DIRECTION_MARKERS[direction];
  const arrowUrl = `url(#${markerId})`;
  return (
    <g
      data-slot={slot}
      data-direction={direction}
      data-animation={animation}
      className={cn(flowEdgeVariants({ intent }), selected && "[--xy-edge-stroke:var(--xy-edge-stroke-selected)]")}
    >
      {arrows.start || arrows.end ? (
        <defs>
          <FlowEdgeArrow id={markerId} />
        </defs>
      ) : null}
      <BaseEdge
        {...base}
        path={d}
        markerStart={arrows.start ? arrowUrl : markerStart}
        markerEnd={arrows.end ? arrowUrl : markerEnd}
        className={cn(flowEdgeVariants({ line }), animation !== "none" && "motion-safe:[stroke-opacity:0.35]", className)}
      />
      {animation === "dash" ? <FlowEdgeDash path={d} /> : null}
      {animation === "dot" ? <FlowEdgeDots path={d} /> : null}
      {selected || loose?.source ? (
        <FlowEdgeGrip edgeId={base.id} end="source" x={points.sourceX} y={points.sourceY} visible={selected} snapped={snappedEnd === "source"} />
      ) : null}
      {selected || loose?.target ? (
        <FlowEdgeGrip edgeId={base.id} end="target" x={points.targetX} y={points.targetY} visible={selected} snapped={snappedEnd === "target"} />
      ) : null}
      {children}
    </g>
  );
}

export function FlowEdge({
  path = FLOW_EDGE_DEFAULTS.path,
  direction,
  animation,
  line,
  intent,
  className,
  children,
  startLabel,
  endLabel,
  ...edge
}: FlowEdgeProps) {
  const { id, style, selected, markerStart, markerEnd, interactionWidth, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition } =
    edge;
  const sourceNode = useInternalNode(edge.source);
  const targetNode = useInternalNode(edge.target);
  const arrows = DIRECTION_MARKERS[direction ?? FLOW_EDGE_DEFAULTS.direction];
  const geometry = getEdgeGeometry({
    path,
    arrows: { start: arrows.start || Boolean(markerStart), end: arrows.end || Boolean(markerEnd) },
    source: getRouteEnd({ point: { x: sourceX, y: sourceY }, side: sourcePosition, node: sourceNode }),
    target: getRouteEnd({ point: { x: targetX, y: targetY }, side: targetPosition, node: targetNode }),
  });
  return (
    <FlowEdgeShape
      slot="flow-edge"
      d={geometry.path}
      points={edge}
      selected={selected}
      loose={getLooseEnds(edge)}
      direction={direction}
      animation={animation}
      line={line}
      intent={intent}
      className={className}
      id={id}
      style={style}
      markerStart={markerStart}
      markerEnd={markerEnd}
      interactionWidth={interactionWidth}
    >
      {children || startLabel || endLabel ? (
        <EdgeLabelRenderer>
          {children ? (
            <FlowEdgeLabelAnchor data-slot="flow-edge-center-label" x={geometry.labelX} y={geometry.labelY}>
              {children}
            </FlowEdgeLabelAnchor>
          ) : null}
          {startLabel ? (
            <FlowEdgeEndLabel x={sourceX} y={sourceY} position={sourcePosition}>
              {startLabel}
            </FlowEdgeEndLabel>
          ) : null}
          {endLabel ? (
            <FlowEdgeEndLabel x={targetX} y={targetY} position={targetPosition}>
              {endLabel}
            </FlowEdgeEndLabel>
          ) : null}
        </EdgeLabelRenderer>
      ) : null}
    </FlowEdgeShape>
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
  fromNode,
  fromHandle,
  toNode,
  toHandle,
  connectionStatus,
  edgeStyle = {},
}: FlowConnectionLineProps) {
  const { path = FLOW_EDGE_DEFAULTS.path, ...style } = edgeStyle;
  const snapped = toNode !== null && toHandle !== null && connectionStatus === "valid";
  const attached = snapped ? getAttachPoint({ node: toNode, handle: toHandle, facing: { x: fromX, y: fromY } }) : null;
  const points = getConnectionLinePoints({
    from: { x: fromX, y: fromY, position: fromPosition },
    to: attached ?? { x: toX, y: toY, position: toPosition },
    fromType: fromHandle.type,
  });
  const isForward = fromHandle.type === "source";
  const overNode = snapped ? toNode : null;
  const movedEnd = isForward ? "target" : "source";
  const geometry = getEdgeGeometry({
    path,
    arrows: DIRECTION_MARKERS[style.direction ?? FLOW_EDGE_DEFAULTS.direction],
    source: getRouteEnd({ point: { x: points.sourceX, y: points.sourceY }, side: points.sourcePosition, node: isForward ? fromNode : overNode }),
    target: getRouteEnd({ point: { x: points.targetX, y: points.targetY }, side: points.targetPosition, node: isForward ? overNode : fromNode }),
  });
  return (
    <FlowEdgeShape
      slot="flow-connection-line"
      d={geometry.path}
      points={points}
      selected
      snappedEnd={snapped ? movedEnd : undefined}
      interactionWidth={NO_INTERACTION_WIDTH}
      {...style}
    />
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
