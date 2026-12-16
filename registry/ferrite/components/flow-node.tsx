import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export interface FlowNodeProps extends ComponentProps<"div"> {
  selected?: boolean;
}

export function FlowNode({ className, selected = false, ...props }: FlowNodeProps) {
  return (
    <div
      data-slot="flow-node"
      data-selected={selected || undefined}
      className={cn(
        "relative w-fit min-w-40 max-w-80 rounded-md border border-border-strong bg-surface-raised text-body text-fg shadow-sm transition-[border-color,box-shadow] duration-[var(--frte-duration-fast)] data-[selected]:border-primary data-[selected]:ring-1 data-[selected]:ring-primary [&>[data-slot=flow-node-header]~*]:border-t",
        className,
      )}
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
