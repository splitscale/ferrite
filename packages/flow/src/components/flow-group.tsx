"use client";

import { NodeResizer, type NodeResizerProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";

export const flowGroupVariants = cva(
  "relative size-full rounded-md border transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] data-[selected]:border-primary",
  {
    variants: {
      intent: {
        none: "border-border-strong bg-surface",
        primary: "border-primary bg-primary-subtle",
        success: "border-success bg-success-subtle",
        warning: "border-warning bg-warning-subtle",
        danger: "border-danger bg-danger-subtle",
      },
      line: {
        solid: "",
        dashed: "border-dashed",
      },
    },
    defaultVariants: { intent: "none", line: "solid" },
  },
);

export type FlowGroupProps = ComponentProps<"div"> &
  VariantProps<typeof flowGroupVariants> & {
    selected?: boolean;
  };

export function FlowGroup({ className, selected = false, intent, line, ...props }: FlowGroupProps) {
  return (
    <div
      data-slot="flow-group"
      data-selected={selected || undefined}
      className={cn(flowGroupVariants({ intent, line }), className)}
      {...props}
    />
  );
}

export function FlowGroupHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-group-header"
      className={cn(
        "flex h-7 items-center gap-1.5 px-2 text-body-sm font-medium text-fg-muted [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function FlowNodeResizer({ lineClassName, handleClassName, ...props }: NodeResizerProps) {
  return (
    <NodeResizer
      lineClassName={cn("border-primary!", lineClassName)}
      handleClassName={cn("size-2! rounded-xs! border! border-primary! bg-surface-raised!", handleClassName)}
      {...props}
    />
  );
}
