"use client";

import { NodeToolbar, type NodeToolbarProps } from "@xyflow/react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@splitscale/ferrite";

export const flowToolbarVariants = cva(
  "nodrag nopan flex gap-1 rounded-md border border-border-strong bg-surface-raised p-1 text-fg shadow-md",
  {
    variants: {
      orientation: {
        horizontal: "flex-row items-stretch",
        vertical: "flex-col items-stretch",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export type FlowToolbarProps = ComponentProps<"div"> & VariantProps<typeof flowToolbarVariants>;

export function FlowToolbar({ className, orientation = "horizontal", ...props }: FlowToolbarProps) {
  return (
    <div
      role="toolbar"
      data-slot="flow-toolbar"
      data-orientation={orientation}
      aria-orientation={orientation ?? undefined}
      className={cn(flowToolbarVariants({ orientation }), className)}
      {...props}
    />
  );
}

export function FlowToolbarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="flow-toolbar-group"
      className={cn("flex gap-0.5 in-data-[orientation=vertical]:flex-col", className)}
      {...props}
    />
  );
}

export function FlowToolbarSeparator({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="flow-toolbar-separator"
      className={cn(
        "shrink-0 bg-border in-data-[orientation=horizontal]:my-1 in-data-[orientation=horizontal]:w-px in-data-[orientation=vertical]:mx-1 in-data-[orientation=vertical]:h-px",
        className,
      )}
      {...props}
    />
  );
}

export type FlowToolbarButtonProps = ComponentProps<"button"> & {
  label?: ReactNode;
  active?: boolean;
};

export function FlowToolbarButton({ className, label, active = false, children, ...props }: FlowToolbarButtonProps) {
  return (
    <button
      type="button"
      data-slot="flow-toolbar-button"
      data-active={active || undefined}
      className={cn(
        "inline-flex min-w-[var(--frte-control-height-md)] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-sm px-1.5 py-1 text-2xs text-fg-muted outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:bg-surface-hover hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus active:bg-surface-active disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-surface-selected data-[active]:text-fg [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
      {label ? <span data-slot="flow-toolbar-button-label">{label}</span> : null}
    </button>
  );
}

export function FlowNodeToolbar({ className, ...props }: NodeToolbarProps) {
  return (
    <NodeToolbar
      data-slot="flow-node-toolbar"
      className={cn(
        "flex items-center gap-0.5 rounded-md border border-border-strong bg-surface-raised p-0.5 text-fg shadow-md",
        className,
      )}
      {...props}
    />
  );
}
