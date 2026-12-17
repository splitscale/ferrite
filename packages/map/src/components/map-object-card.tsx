"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@splitscale/ferrite";
import { MapMarker, MarkerContent } from "@/components/map-marker";
import { FLOATING_CLASS } from "@/lib/constants/map-styles";

const DEFAULT_OFFSET: [number, number] = [0, -48];

export type MapObjectCardProps = ComponentProps<"div"> & {
  longitude: number;
  latitude: number;
  offset?: [x: number, y: number];
};

export function MapObjectCard({ longitude, latitude, offset = DEFAULT_OFFSET, className, children, ...props }: MapObjectCardProps) {
  const [x, y] = offset;
  return (
    <MapMarker longitude={longitude} latitude={latitude}>
      <MarkerContent className="size-0 cursor-default">
        <svg aria-hidden className="pointer-events-none absolute top-0 left-0 size-px overflow-visible">
          <line x1={0} y1={0} x2={x} y2={y} className="stroke-fg stroke-1" strokeDasharray="3 2" />
        </svg>
        <div
          data-slot="map-object-card"
          className={cn(FLOATING_CLASS, "absolute w-max min-w-36 -translate-x-1/2", y <= 0 && "-translate-y-full", className)}
          style={{ left: x, top: y }}
          {...props}
        >
          {children}
        </div>
      </MarkerContent>
    </MapMarker>
  );
}

export type MapObjectCardHeaderProps = ComponentProps<"div"> & { icon?: ReactNode; count?: ReactNode };

export function MapObjectCardHeader({ icon, count, children, className, ...props }: MapObjectCardHeaderProps) {
  return (
    <div
      data-slot="map-object-card-header"
      className={cn("flex items-center gap-1.5 px-2 py-1 text-body-sm font-medium [&_svg]:size-3.5", className)}
      {...props}
    >
      {icon}
      <span className="flex-1">{children}</span>
      {count === undefined ? null : <span className="bg-primary-subtle px-1 text-primary-text tabular-nums">{count}</span>}
    </div>
  );
}

export function MapObjectCardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="map-object-card-content" className={cn("border-t border-border px-2 py-1", className)} {...props} />;
}
