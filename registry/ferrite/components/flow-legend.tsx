import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const flowLegendVariants = cva("nodrag nopan grid gap-1 text-body-sm text-fg", {
  variants: {
    variant: {
      floating: "rounded-md border border-border-strong bg-surface-raised p-2 shadow-md",
      plain: "",
    },
  },
  defaultVariants: { variant: "floating" },
});

export type FlowLegendProps = ComponentProps<"div"> & VariantProps<typeof flowLegendVariants>;

export function FlowLegend({ className, variant, ...props }: FlowLegendProps) {
  return <div data-slot="flow-legend" className={cn(flowLegendVariants({ variant }), className)} {...props} />;
}

export function FlowLegendTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="flow-legend-title" className={cn("pb-0.5 font-medium text-fg-muted", className)} {...props} />
  );
}

export function FlowLegendItem({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="flow-legend-item" className={cn("flex min-w-0 items-center gap-2", className)} {...props} />
  );
}

export const flowLegendSwatchVariants = cva("size-3 shrink-0 rounded-xs", {
  variants: {
    intent: {
      none: "bg-fg-muted",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
    },
    shape: {
      square: "",
      circle: "rounded-full",
      line: "h-0.5 w-3 rounded-none",
    },
  },
  defaultVariants: { intent: "none", shape: "square" },
});

export type FlowLegendSwatchProps = ComponentProps<"span"> & VariantProps<typeof flowLegendSwatchVariants>;

export function FlowLegendSwatch({ className, intent, shape, ...props }: FlowLegendSwatchProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="flow-legend-swatch"
      className={cn(flowLegendSwatchVariants({ intent, shape }), className)}
      {...props}
    />
  );
}

export function FlowLegendLabel({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="flow-legend-label" className={cn("min-w-0 flex-1 truncate", className)} {...props} />;
}

export function FlowLegendCount({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="flow-legend-count"
      className={cn("shrink-0 text-fg-muted tabular-nums", className)}
      {...props}
    />
  );
}
