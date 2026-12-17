"use client";

import type { ComponentProps } from "react";
import { Button, Separator, cn } from "@splitscale/ferrite";
import { FLOATING_CLASS } from "@/lib/constants/map-styles";

export function MapToolbar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="toolbar"
      data-slot="map-toolbar"
      className={cn(FLOATING_CLASS, "absolute top-2 left-1/2 z-10 flex w-max -translate-x-1/2 items-center gap-0.5 p-0.5", className)}
      {...props}
    />
  );
}

export type MapToolbarButtonProps = ComponentProps<typeof Button> & { pressed?: boolean };

export function MapToolbarButton({ pressed, className, ...props }: MapToolbarButtonProps) {
  return (
    <Button
      data-slot="map-toolbar-button"
      variant="ghost"
      aria-pressed={pressed}
      className={cn("aria-pressed:bg-surface-selected aria-pressed:text-primary-text", className)}
      {...props}
    />
  );
}

export function MapToolbarSeparator({ className, ...props }: ComponentProps<typeof Separator>) {
  return <Separator orientation="vertical" data-slot="map-toolbar-separator" className={cn("mx-0.5", className)} {...props} />;
}
