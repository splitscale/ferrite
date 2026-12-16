"use client";

import { MiniMap, type MiniMapProps } from "@xyflow/react";
import { cn } from "@/registry/ferrite/lib/utils";

const MINIMAP_THEME =
  "[--xy-minimap-background-color:var(--frte-surface-raised)] [--xy-minimap-mask-background-color:color-mix(in_oklab,var(--frte-surface)_70%,transparent)] [--xy-minimap-mask-stroke-color:var(--frte-intent-primary)] [--xy-minimap-mask-stroke-width:1] [--xy-minimap-node-background-color:var(--frte-border-strong)] [--xy-minimap-node-stroke-color:transparent]";

export function FlowMiniMap({ className, ...props }: MiniMapProps) {
  return (
    <MiniMap
      pannable
      zoomable
      className={cn("overflow-hidden rounded-md border border-border-strong shadow-md", MINIMAP_THEME, className)}
      {...props}
    />
  );
}
