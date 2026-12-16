"use client";

import { Handle, type HandleProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/ferrite/lib/utils";
import { SIDE_POSITION } from "@/registry/ferrite/lib/constants/flow";
import type { FlowSide } from "@/registry/ferrite/lib/types/flow";

export const flowHandleVariants = cva(
  "size-2.5 border transition-colors [--xy-handle-background-color:var(--frte-surface-raised)] before:absolute before:-inset-2 before:content-[''] hover:[--xy-handle-background-color:currentColor] [&.connectingto]:[--xy-handle-background-color:currentColor]",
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
      position={SIDE_POSITION[side]}
      className={cn(flowHandleVariants({ shape, intent }), className)}
      {...props}
    />
  );
}
