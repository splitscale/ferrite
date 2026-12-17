import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";

export function MapBubble({ size, className, style, ...props }: ComponentProps<"span"> & { size: number }) {
  return (
    <span
      data-slot="map-bubble"
      className={cn("block rounded-full border border-primary bg-primary/60", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    />
  );
}
