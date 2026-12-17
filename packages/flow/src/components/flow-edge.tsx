"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  useInternalNode,
  type BaseEdgeProps,
  type ConnectionLineComponentProps,
  type EdgeProps,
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
  LOOSE_DOT_RADIUS_PX,
  LOOSE_DOT_TIP_X,
  NO_INTERACTION_WIDTH,
  UNIT_VIEW_BOX,
} from "@/lib/constants/flow";
import { EDGE_FILL_CLASS, MOVING_STROKE_CLASS } from "@/lib/constants/flow-styles";
import {
  getConnectionLinePoints,
  getEdgeGeometry,
  getEndLabelPoint,
  getFloatingEdgePoints,
  getFloatingNode,
  getLooseLook,
  getMarkerId,
} from "@/lib/helpers/flow-edge";
import { getHeldLooseEnds, getLooseEnds } from "@/lib/helpers/flow-parking";
import type { FlowAnimation, FlowDirection, FlowLine, FlowLooseEnds, FlowLooseLook, FlowPath } from "@/lib/types/flow";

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

function FlowLooseDot({ id, look }: { id: string; look: FlowLooseLook }) {
  const size = 2 * LOOSE_DOT_RADIUS_PX;
  return (
    <marker
      id={id}
      data-slot="flow-loose-dot"
      refX={LOOSE_DOT_TIP_X[look]}
      refY={LOOSE_DOT_RADIUS_PX}
      markerWidth={size}
      markerHeight={size}
      markerUnits="userSpaceOnUse"
      orient="auto-start-reverse"
    >
      <circle cx={LOOSE_DOT_RADIUS_PX} cy={LOOSE_DOT_RADIUS_PX} r={LOOSE_DOT_RADIUS_PX} className={EDGE_FILL_CLASS} />
    </marker>
  );
}

function FlowLooseDots({ d, start, end }: { d: string; start?: FlowLooseLook; end?: FlowLooseLook }) {
  const id = getMarkerId(useId());
  return (
    <>
      <defs>
        {start ? <FlowLooseDot id={`${id}-start`} look={start} /> : null}
        {end ? <FlowLooseDot id={`${id}-end`} look={end} /> : null}
      </defs>
      <path
        d={d}
        className="pointer-events-none fill-none stroke-none"
        markerStart={start ? `url(#${id}-start)` : undefined}
        markerEnd={end ? `url(#${id}-end)` : undefined}
      />
    </>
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
    looseEnds: FlowLooseEnds;
    className?: string;
    children?: ReactNode;
  };

function FlowEdgeShape({
  slot,
  d,
  looseEnds,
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
  const start = arrows.start ? arrowUrl : markerStart;
  const end = arrows.end ? arrowUrl : markerEnd;
  const looseStart = getLooseLook({ loose: looseEnds.start, marker: start });
  const looseEnd = getLooseLook({ loose: looseEnds.end, marker: end });
  return (
    <g
      data-slot={slot}
      data-direction={direction}
      data-animation={animation}
      data-loose-start={looseStart}
      data-loose-end={looseEnd}
      className={flowEdgeVariants({ intent })}
    >
      {arrows.start || arrows.end ? (
        <defs>
          <FlowEdgeArrow id={markerId} />
        </defs>
      ) : null}
      {looseStart || looseEnd ? <FlowLooseDots d={d} start={looseStart} end={looseEnd} /> : null}
      <BaseEdge
        {...base}
        path={d}
        markerStart={start}
        markerEnd={end}
        className={cn(flowEdgeVariants({ line }), animation !== "none" && "motion-safe:[stroke-opacity:0.35]", className)}
      />
      {animation === "dash" ? <FlowEdgeDash path={d} /> : null}
      {animation === "dot" ? <FlowEdgeDots path={d} /> : null}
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
  const { id, style, markerStart, markerEnd, interactionWidth, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition } =
    edge;
  const geometry = getEdgeGeometry({ path, points: edge });
  return (
    <FlowEdgeShape
      slot="flow-edge"
      d={geometry.path}
      looseEnds={getLooseEnds(edge)}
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
  edgeStyle = {},
}: FlowConnectionLineProps) {
  const { path = FLOW_EDGE_DEFAULTS.path, ...style } = edgeStyle;
  const geometry = getEdgeGeometry({
    path,
    points: getConnectionLinePoints({
      from: { x: fromX, y: fromY, position: fromPosition },
      to: { x: toX, y: toY, position: toPosition },
      fromType: fromHandle.type,
    }),
  });
  return (
    <FlowEdgeShape
      slot="flow-connection-line"
      d={geometry.path}
      looseEnds={getHeldLooseEnds({ fixedNode: fromNode.id, fixedEnd: fromHandle.type })}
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
