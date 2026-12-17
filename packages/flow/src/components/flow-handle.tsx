"use client";

import { Handle, Position, useConnection, type HandleProps, type HandleType } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import { Plus, X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn, TooltipContent } from "@splitscale/ferrite";
import {
  FLOW_HANDLE_KIND_LABEL,
  HANDLE_METER_CENTER,
  HANDLE_METER_CIRCLE_RADIUS,
  HANDLE_METER_INSET,
  HANDLE_METER_RADIUS,
  HANDLE_METER_SIZE,
  HANDLE_METER_START_ANGLE,
  HANDLE_METER_VIEW_BOX,
  HANDLE_PLUS_STROKE_WIDTH,
  SIDE_POSITION,
  SINGLE_CONNECTION,
} from "@/lib/constants/flow";
import { getMeterSegments } from "@/lib/helpers/flow-handle";
import { useFlowConnectIntent } from "@/hooks/use-flow-connect-intent";
import { useFlowHandleCount } from "@/hooks/use-flow-handle-count";
import { useFlowHandlePickup } from "@/hooks/use-flow-handle-pickup";
import type { FlowSide } from "@/lib/types/flow";

export const flowHandleVariants = cva(
  "group/handle size-2.5 border transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] [--xy-handle-background-color:var(--frte-surface-raised)] before:absolute before:-inset-2 before:content-[''] hover:[--xy-handle-background-color:currentColor] [&.connectingto]:[--xy-handle-background-color:currentColor] data-[single]:[--xy-handle-background-color:currentColor] data-[full]:opacity-50 data-[connect=incompatible]:border-danger data-[connect=incompatible]:text-danger",
  {
    variants: {
      shape: {
        square: "rounded-xs",
        circle: "rounded-full",
      },
      intent: {
        none: "border-fg-muted text-primary hover:border-primary",
        primary: "border-primary text-primary",
        success: "border-success text-success",
        warning: "border-warning text-warning",
        danger: "border-danger text-danger",
      },
    },
    defaultVariants: { shape: "square", intent: "none" },
  },
);

export type FlowHandleProps = Omit<HandleProps, "position"> &
  VariantProps<typeof flowHandleVariants> & {
    side: FlowSide;
    maxConnections?: number;
    pickup?: boolean;
    className?: string;
  };

type FlowHandleMeterProps = {
  readonly count: number;
  readonly max: number;
  readonly circle: boolean;
};

function FlowHandleMeterShape({ circle, className, dashArray }: { circle: boolean; className: string; dashArray: string }) {
  const style = { strokeDasharray: dashArray };
  if (circle) {
    return (
      <circle
        cx={HANDLE_METER_CENTER}
        cy={HANDLE_METER_CENTER}
        r={HANDLE_METER_CIRCLE_RADIUS}
        pathLength={1}
        transform={`rotate(${HANDLE_METER_START_ANGLE} ${HANDLE_METER_CENTER} ${HANDLE_METER_CENTER})`}
        className={className}
        style={style}
      />
    );
  }
  return (
    <rect
      x={HANDLE_METER_INSET}
      y={HANDLE_METER_INSET}
      width={HANDLE_METER_SIZE}
      height={HANDLE_METER_SIZE}
      rx={HANDLE_METER_RADIUS}
      pathLength={1}
      className={className}
      style={style}
    />
  );
}

function FlowHandleMeter({ count, max, circle }: FlowHandleMeterProps) {
  const { filled, step } = getMeterSegments({ count, max });
  return (
    <svg
      data-slot="flow-handle-meter"
      aria-hidden
      viewBox={HANDLE_METER_VIEW_BOX}
      className="pointer-events-none absolute -inset-px overflow-visible"
    >
      <FlowHandleMeterShape
        circle={circle}
        dashArray={`${filled} 1`}
        className="fill-none stroke-current transition-[stroke-dasharray] duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] motion-reduce:transition-none"
      />
      <FlowHandleMeterShape
        circle={circle}
        dashArray={`0 ${filled} ${step} 1`}
        className="fill-none opacity-0 group-data-[connect=candidate]/handle:stroke-fg-muted group-data-[connect=candidate]/handle:opacity-100 group-data-[connect=over]/handle:stroke-fg group-data-[connect=over]/handle:opacity-100"
      />
    </svg>
  );
}

type FlowHandleBaseProps = Omit<FlowHandleProps, "maxConnections"> & {
  full?: boolean;
  single?: boolean;
};

const HANDLE_ICON = "pointer-events-none absolute inset-0 m-auto size-2 group-hover/handle:text-on-intent";

function FlowHandleIcon({ type, incompatible }: { type: HandleType; incompatible: boolean }) {
  if (incompatible) {
    return (
      <X
        aria-hidden
        strokeWidth={HANDLE_PLUS_STROKE_WIDTH}
        className={cn(HANDLE_ICON, "text-danger group-data-[single]/handle:text-on-intent group-[.connectingto]/handle:text-on-intent")}
      />
    );
  }
  if (type !== "source") return null;
  return (
    <Plus
      aria-hidden
      strokeWidth={HANDLE_PLUS_STROKE_WIDTH}
      className={cn(HANDLE_ICON, "text-fg-muted group-[.connectingfrom]/handle:text-on-intent")}
    />
  );
}

function FlowHandleBase({
  className,
  side,
  shape,
  intent,
  full = false,
  single,
  pickup = true,
  onMouseDownCapture,
  children,
  ...props
}: FlowHandleBaseProps) {
  const connect = useFlowConnectIntent({ type: props.type, id: props.id, full });
  const pickUp = useFlowHandlePickup({ type: props.type, id: props.id, enabled: pickup });
  return (
    <Handle
      data-slot="flow-handle"
      data-side={side}
      data-full={full ? "" : undefined}
      data-single={single ? "" : undefined}
      data-connect={connect}
      position={SIDE_POSITION[side]}
      className={cn(flowHandleVariants({ shape, intent }), className)}
      onMouseDownCapture={(event) => {
        onMouseDownCapture?.(event);
        pickUp(event);
      }}
      {...props}
    >
      <FlowHandleIcon type={props.type} incompatible={connect === "incompatible"} />
      {children}
    </Handle>
  );
}

function FlowHandleWithLimit({ maxConnections, isConnectable = true, ...props }: FlowHandleBaseProps & { maxConnections: number }) {
  const count = useFlowHandleCount({ type: props.type, id: props.id });
  const full = count >= maxConnections;
  const single = props.type === "target" && maxConnections === SINGLE_CONNECTION;
  return (
    <FlowHandleBase {...props} full={full} single={single} isConnectable={isConnectable && !full}>
      <FlowHandleMeter count={count} max={maxConnections} circle={props.shape === "circle"} />
      {props.children}
    </FlowHandleBase>
  );
}

export function FlowHandle({ maxConnections, ...props }: FlowHandleProps) {
  if (maxConnections === undefined) return <FlowHandleBase {...props} />;
  return <FlowHandleWithLimit maxConnections={maxConnections} {...props} />;
}

export function FlowNodeHandles({ acceptsConnections = true }: { acceptsConnections?: boolean }) {
  const connecting = useConnection((connection) => connection.inProgress);
  return (
    <>
      <Handle
        data-slot="flow-node-handle"
        data-connecting={connecting ? "" : undefined}
        type="target"
        position={Position.Top}
        isConnectableStart={false}
        isConnectableEnd={acceptsConnections}
        className="!inset-0 !size-full !min-h-0 !min-w-0 !translate-x-0 !translate-y-0 !rounded-none !border-0 !bg-transparent !pointer-events-none opacity-0 data-[connecting]:!pointer-events-auto"
      />
      <Handle
        data-slot="flow-node-handle"
        type="source"
        position={Position.Bottom}
        isConnectableEnd={false}
        className="!pointer-events-none top-1/2 left-1/2 opacity-0"
      />
    </>
  );
}

export function FlowHandleLabel({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="flow-handle-label"
      className={cn(
        "pointer-events-none absolute whitespace-nowrap text-2xs text-fg-muted group-data-[side=left]/handle:top-1/2 group-data-[side=left]/handle:left-full group-data-[side=left]/handle:ml-1.5 group-data-[side=left]/handle:-translate-y-1/2 group-data-[side=right]/handle:top-1/2 group-data-[side=right]/handle:right-full group-data-[side=right]/handle:mr-1.5 group-data-[side=right]/handle:-translate-y-1/2 group-data-[side=top]/handle:top-full group-data-[side=top]/handle:left-1/2 group-data-[side=top]/handle:mt-1 group-data-[side=top]/handle:-translate-x-1/2 group-data-[side=bottom]/handle:bottom-full group-data-[side=bottom]/handle:left-1/2 group-data-[side=bottom]/handle:mb-1 group-data-[side=bottom]/handle:-translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

export function FlowHandleTooltipContent({ className, ...props }: ComponentProps<typeof TooltipContent>) {
  return (
    <TooltipContent
      data-slot="flow-handle-tooltip-content"
      className={cn(
        "flex max-w-64 flex-col gap-1 border border-border-strong bg-surface-raised px-2.5 py-2 text-fg",
        className,
      )}
      {...props}
    />
  );
}

export function FlowHandleTooltipHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-handle-tooltip-header" className={cn("flex items-center gap-2", className)} {...props} />;
}

export function FlowHandleTooltipTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="flow-handle-tooltip-title"
      className={cn("min-w-0 flex-1 truncate font-medium text-body-sm", className)}
      {...props}
    />
  );
}

export function FlowHandleTooltipKind({ type, className, ...props }: ComponentProps<"span"> & { type: HandleType }) {
  return (
    <span
      data-slot="flow-handle-tooltip-kind"
      data-type={type}
      className={cn("shrink-0 text-2xs font-medium uppercase tracking-wide text-fg-muted", className)}
      {...props}
    >
      {FLOW_HANDLE_KIND_LABEL[type]}
    </span>
  );
}

export function FlowHandleTooltipType({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      data-slot="flow-handle-tooltip-type"
      className={cn("self-start rounded-xs bg-surface-active px-1 font-mono text-2xs text-fg", className)}
      {...props}
    />
  );
}

export function FlowHandleTooltipDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="flow-handle-tooltip-description" className={cn("text-2xs text-fg-muted", className)} {...props} />;
}
