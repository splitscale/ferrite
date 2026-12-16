"use client";

import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { writeDragType } from "@/registry/ferrite/lib/helpers/flow-drag";

export function FlowPalette({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="flow-palette" className={cn("flex flex-col gap-1", className)} {...props} />;
}

export type FlowPaletteItemProps = ComponentProps<"div"> & {
  type: string;
};

export function FlowPaletteItem({ className, type, onDragStart, ...props }: FlowPaletteItemProps) {
  return (
    <div
      draggable
      data-slot="flow-palette-item"
      data-type={type}
      onDragStart={(event) => {
        writeDragType(event, type);
        onDragStart?.(event);
      }}
      className={cn(
        "flex h-[var(--frte-control-height-md)] cursor-grab select-none items-center gap-2 rounded-sm border border-border-strong bg-surface-raised px-2 text-body text-fg transition-colors duration-[var(--frte-duration-fast)] hover:bg-surface-hover active:cursor-grabbing [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}
