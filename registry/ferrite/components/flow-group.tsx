"use client";

import { NodeResizer, type NodeResizerProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const flowGroupVariants = cva(
  "relative size-full rounded-md border transition-[border-color,box-shadow] duration-[var(--frte-duration-fast)] data-[selected]:border-primary data-[selected]:ring-1 data-[selected]:ring-primary",
  {
    variants: {
      intent: {
        none: "border-border-strong bg-[color-mix(in_oklab,var(--frte-surface-raised)_55%,transparent)]",
        primary: "border-primary bg-[color-mix(in_oklab,var(--frte-intent-primary)_8%,transparent)]",
        success: "border-success bg-[color-mix(in_oklab,var(--frte-intent-success)_8%,transparent)]",
        warning: "border-warning bg-[color-mix(in_oklab,var(--frte-intent-warning)_8%,transparent)]",
        danger: "border-danger bg-[color-mix(in_oklab,var(--frte-intent-danger)_8%,transparent)]",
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
