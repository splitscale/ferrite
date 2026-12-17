"use client";

import { MiniMap, type MiniMapProps } from "@xyflow/react";
import { cn } from "@splitscale/ferrite";
import { MINIMAP_THEME_CLASS } from "@/lib/constants/flow-styles";

export function FlowMiniMap({ className, ...props }: MiniMapProps) {
  return (
    <MiniMap
      pannable
      zoomable
      className={cn("overflow-hidden rounded-md border border-border-strong shadow-md", MINIMAP_THEME_CLASS, className)}
      {...props}
    />
  );
}
