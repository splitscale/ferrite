import { cva, type VariantProps } from "class-variance-authority";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComponentProps } from "react";
import { Badge } from "@/registry/ferrite/ui/badge";
import { Spinner } from "@/registry/ferrite/ui/spinner";
import { cn } from "@/registry/ferrite/lib/utils";
import { FLOW_STATUS } from "@/registry/ferrite/lib/constants/flow";
import type { FlowStatus } from "@/registry/ferrite/lib/types/flow";

export const flowNodeVariants = cva(
  "relative w-fit border text-fg transition-[border-color,box-shadow,background-color] duration-[var(--frte-duration-fast)]",
  {
    variants: {
      variant: {
        default:
          "bg-surface-raised shadow-sm data-[selected]:border-primary data-[selected]:ring-1 data-[selected]:ring-primary [&>[data-slot=flow-node-header]~*]:border-t",
        solid:
          "border-transparent shadow-sm data-[selected]:outline-2 data-[selected]:outline-offset-2 data-[selected]:outline-focus",
        placeholder:
          "border-dashed border-border-strong bg-transparent text-fg-muted hover:border-fg-muted hover:text-fg data-[selected]:border-primary",
      },
      size: {
        default: "min-w-40 max-w-80 rounded-md text-body",
        compact: "flex h-6 min-w-0 max-w-60 items-center gap-1 rounded-sm px-1 text-body-sm",
      },
      intent: {
        none: "",
        primary: "",
        success: "",
        warning: "",
        danger: "",
      },
    },
    compoundVariants: [
      { variant: "default", intent: "none", class: "border-border-strong" },
      { variant: "default", intent: "primary", class: "border-primary" },
      { variant: "default", intent: "success", class: "border-success" },
      { variant: "default", intent: "warning", class: "border-warning" },
      { variant: "default", intent: "danger", class: "border-danger" },
      { variant: "solid", intent: "none", class: "bg-surface-active text-fg" },
      { variant: "solid", intent: "primary", class: "bg-primary text-on-intent" },
      { variant: "solid", intent: "success", class: "bg-success text-on-intent" },
      { variant: "solid", intent: "warning", class: "bg-warning text-on-warning" },
      { variant: "solid", intent: "danger", class: "bg-danger text-on-intent" },
    ],
    defaultVariants: { variant: "default", size: "default", intent: "none" },
  },
);

export type FlowNodeProps = ComponentProps<"div"> &
  VariantProps<typeof flowNodeVariants> & {
    selected?: boolean;
  };

export function FlowNode({ className, selected = false, variant, size, intent, ...props }: FlowNodeProps) {
  return (
    <div
      data-slot="flow-node"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      data-selected={selected || undefined}
      className={cn(flowNodeVariants({ variant, size, intent }), className)}
      {...props}
    />
  );
}

export function FlowNodeHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-node-header"
      className={cn("relative flex min-h-10 items-center gap-2 px-2 py-1.5", className)}
      {...props}
    />
  );
}

export function FlowNodeIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="flow-node-icon"
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-sm bg-surface-hover text-fg-muted [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export function FlowNodeHeading({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-node-heading" className={cn("min-w-0 flex-1", className)} {...props} />;
}

export function FlowNodeTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-node-title" className={cn("truncate font-medium", className)} {...props} />;
}

export function FlowNodeDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="flow-node-description" className={cn("truncate text-body-sm text-fg-muted", className)} {...props} />
  );
}

export function FlowNodeAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-node-action"
      className={cn("nodrag nopan ml-auto flex shrink-0 items-center gap-1 pl-2", className)}
      {...props}
    />
  );
}

export function FlowNodeContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-node-content" className={cn("border-border p-2", className)} {...props} />;
}

export function FlowNodeRows({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-node-rows" className={cn("border-border py-1", className)} {...props} />;
}

export function FlowNodeRowIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="flow-node-row-icon"
      className={cn("inline-flex size-3.5 shrink-0 items-center justify-center text-fg-muted [&_svg]:size-3.5", className)}
      {...props}
    />
  );
}

export function FlowNodeRowLabel({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="flow-node-row-label" className={cn("min-w-0 flex-1 truncate", className)} {...props} />;
}

export function FlowNodeRowMeta({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="flow-node-row-meta"
      className={cn("ml-auto shrink-0 font-mono text-2xs text-fg-muted", className)}
      {...props}
    />
  );
}

export function FlowNodeRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-node-row"
      className={cn("relative flex h-7 items-center gap-2 px-3 text-body-sm", className)}
      {...props}
    />
  );
}

export function FlowNodeFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-node-footer"
      className={cn("nodrag nopan flex items-center gap-1 border-border p-2", className)}
      {...props}
    />
  );
}

export type FlowNodeExpandProps = ComponentProps<"button"> & {
  side: "left" | "right";
};

export function FlowNodeExpand({ className, side, children, ...props }: FlowNodeExpandProps) {
  return (
    <button
      type="button"
      data-slot="flow-node-expand"
      data-side={side}
      className={cn(
        "nodrag nopan inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs text-current opacity-70 outline-none transition-[opacity,background-color] duration-[var(--frte-duration-fast)] hover:bg-[color-mix(in_oklab,currentColor_15%,transparent)] hover:opacity-100 focus-visible:outline-2 focus-visible:outline-focus [&_svg]:size-3",
        className,
      )}
      {...props}
    >
      {children ?? (side === "left" ? <ChevronLeft /> : <ChevronRight />)}
    </button>
  );
}

export type FlowNodeStatusProps = Omit<ComponentProps<typeof Badge>, "intent" | "variant"> & {
  status: FlowStatus;
};

export function FlowNodeStatus({ status, className, children, ...props }: FlowNodeStatusProps) {
  const meta = FLOW_STATUS[status];
  const Icon = meta.icon;
  return (
    <Badge
      data-slot="flow-node-status"
      data-status={status}
      variant="ghost"
      intent={meta.intent}
      className={cn("shrink-0", className)}
      {...props}
    >
      {Icon ? <Icon aria-hidden="true" /> : <Spinner size="sm" variant="dot-matrix" className="size-3" />}
      {children ?? meta.label}
    </Badge>
  );
}

export const flowNodeBadgeVariants = cva(
  "pointer-events-none absolute z-10 inline-flex h-4 min-w-4 items-center justify-center gap-0.5 rounded-full border px-1 text-2xs font-medium tabular-nums [&_svg]:size-2.5",
  {
    variants: {
      corner: {
        "top-right": "top-0 right-0 translate-x-1/2 -translate-y-1/2",
        "top-left": "top-0 left-0 -translate-x-1/2 -translate-y-1/2",
        "bottom-right": "right-0 bottom-0 translate-x-1/2 translate-y-1/2",
        "bottom-left": "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
      },
      intent: {
        none: "border-border-strong bg-surface-raised text-fg",
        primary: "border-transparent bg-primary text-on-intent",
        success: "border-transparent bg-success text-on-intent",
        warning: "border-transparent bg-warning text-on-warning",
        danger: "border-transparent bg-danger text-on-intent",
      },
    },
    defaultVariants: { corner: "top-right", intent: "none" },
  },
);

export type FlowNodeBadgeProps = ComponentProps<"span"> & VariantProps<typeof flowNodeBadgeVariants>;

export function FlowNodeBadge({ className, corner, intent, ...props }: FlowNodeBadgeProps) {
  return (
    <span
      data-slot="flow-node-badge"
      className={cn(flowNodeBadgeVariants({ corner, intent }), className)}
      {...props}
    />
  );
}
