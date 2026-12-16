"use client";

import { Handle, type HandleProps } from "@xyflow/react";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Badge } from "@/registry/ferrite/ui/badge";
import { Spinner } from "@/registry/ferrite/ui/spinner";
import { cn } from "@/registry/ferrite/lib/utils";
import { FLOW_STATUS } from "@/registry/ferrite/lib/constants/flow";
import type { FlowStatus } from "@/registry/ferrite/lib/types/flow";

export interface FlowNodeProps extends ComponentProps<"div"> {
  selected?: boolean;
}

export function FlowNode({ className, selected = false, ...props }: FlowNodeProps) {
  return (
    <div
      data-slot="flow-node"
      data-selected={selected || undefined}
      className={cn(
        "w-60 rounded-md border border-border-strong bg-surface-raised text-body text-fg shadow-sm transition-[border-color,box-shadow] duration-[var(--frte-duration-fast)] data-[selected]:border-primary data-[selected]:ring-1 data-[selected]:ring-primary",
        className,
      )}
      {...props}
    />
  );
}

export interface FlowNodeHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
}

export function FlowNodeHeader({ className, icon: Icon, title, description, children, ...props }: FlowNodeHeaderProps) {
  return (
    <div data-slot="flow-node-header" className={cn("relative flex h-12.5 items-center gap-2 p-2", className)} {...props}>
      {Icon ? (
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm bg-surface-hover text-fg-muted">
          <Icon aria-hidden="true" className="size-4" />
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <div data-slot="flow-node-title" className="truncate font-medium">
          {title}
        </div>
        {description ? (
          <div data-slot="flow-node-description" className="truncate text-body-sm text-fg-muted">
            {description}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function FlowNodeContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-node-content" className={cn("border-t border-border p-2", className)} {...props} />;
}

export function FlowNodeFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="flow-node-footer"
      className={cn("nodrag nopan flex items-center gap-1 border-t border-border p-2", className)}
      {...props}
    />
  );
}

export function FlowNodeStatus({ status }: { status: FlowStatus }) {
  const { label, intent, icon: Icon } = FLOW_STATUS[status];
  return (
    <Badge data-slot="flow-node-status" variant="ghost" intent={intent} className="shrink-0">
      {Icon ? (
        <Icon aria-hidden="true" />
      ) : (
        <Spinner variant="dot-matrix" intent="primary" aria-hidden="true" className="size-3" />
      )}
      {label}
    </Badge>
  );
}

export function FlowHandle({ className, ...props }: HandleProps & { className?: string }) {
  return (
    <Handle
      data-slot="flow-handle"
      className={cn(
        "size-2.5 rounded-xs border border-fg-muted transition-colors [--xy-handle-background-color:var(--frte-surface-raised)] before:absolute before:-inset-2 before:content-[''] hover:border-primary hover:[--xy-handle-background-color:var(--frte-intent-primary)] [&.connectingto]:border-primary [&.connectingto]:[--xy-handle-background-color:var(--frte-intent-primary)]",
        className,
      )}
      {...props}
    />
  );
}
