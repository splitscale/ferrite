"use client";

import { Handle, type HandleProps, type HandleType } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn, TooltipContent } from "@splitscale/ferrite";
import { FLOW_HANDLE_KIND_LABEL, SIDE_POSITION } from "@/lib/constants/flow";
import type { FlowSide } from "@/lib/types/flow";

export const flowHandleVariants = cva(
  "group/handle size-2.5 border transition-colors [--xy-handle-background-color:var(--frte-surface-raised)] before:absolute before:-inset-2 before:content-[''] hover:[--xy-handle-background-color:currentColor] [&.connectingto]:[--xy-handle-background-color:currentColor]",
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
    className?: string;
  };

export function FlowHandle({ className, side, shape, intent, ...props }: FlowHandleProps) {
  return (
    <Handle
      data-slot="flow-handle"
      data-side={side}
      position={SIDE_POSITION[side]}
      className={cn(flowHandleVariants({ shape, intent }), className)}
      {...props}
    />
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
