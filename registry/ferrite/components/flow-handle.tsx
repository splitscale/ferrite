"use client";

import { Handle, type HandleProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { SIDE_POSITION } from "@/registry/ferrite/lib/constants/flow";
import type { FlowSide } from "@/registry/ferrite/lib/types/flow";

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
