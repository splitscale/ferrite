"use client";

import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import { useMapScale } from "@/hooks/use-map-scale";
import type { MapScaleUnit } from "@/lib/types/map-operations";

export type MapScaleProps = ComponentProps<"div"> & { unit?: MapScaleUnit };

export function MapScale({ unit = "metric", className, style, ...props }: MapScaleProps) {
  const scale = useMapScale(unit);
  if (!scale) return null;
  return (
    <div
      data-slot="map-scale"
      className={cn(
        "pointer-events-none absolute bottom-2 left-2 z-10 border-x border-b border-fg px-1 text-2xs text-fg tabular-nums",
        className,
      )}
      style={{ width: scale.width, ...style }}
      {...props}
    >
      {scale.label}
    </div>
  );
}
