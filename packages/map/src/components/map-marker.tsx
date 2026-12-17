"use client";

import type { MarkerOptions, PopupOptions } from "maplibre-gl";
import { cva, type VariantProps } from "class-variance-authority";
import { useEffect, useMemo, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@splitscale/ferrite";
import { MapPopupContent } from "@/components/map-popup";
import { useMap, useMapMarker } from "@/hooks/use-map";
import { useMapPopup } from "@/hooks/use-map-popup";
import { useMarkerInstance, type MarkerHandlers } from "@/hooks/use-marker-instance";
import { TOOLTIP_CLASS } from "@/lib/constants/map-styles";
import { MarkerContext } from "@/lib/contexts/map";

export type MapMarkerProps = Omit<MarkerOptions, "element"> &
  MarkerHandlers & {
    longitude: number;
    latitude: number;
    children: ReactNode;
  };

export function MapMarker({
  longitude,
  latitude,
  children,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onDragStart,
  onDrag,
  onDragEnd,
  ...options
}: MapMarkerProps) {
  const marker = useMarkerInstance({
    longitude,
    latitude,
    options,
    handlers: { onClick, onMouseEnter, onMouseLeave, onDragStart, onDrag, onDragEnd },
  });
  const context = useMemo(() => ({ marker }), [marker]);

  return <MarkerContext value={context}>{children}</MarkerContext>;
}

export const markerDotVariants = cva("block size-3.5 rounded-full border-2 border-surface-raised", {
  variants: {
    intent: {
      none: "bg-fg-muted",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
    },
  },
  defaultVariants: { intent: "primary" },
});

export function MarkerDot({ className, intent, ...props }: ComponentProps<"span"> & VariantProps<typeof markerDotVariants>) {
  return <span data-slot="marker-dot" className={cn(markerDotVariants({ intent }), className)} {...props} />;
}

export function MarkerContent({ children, className, ...props }: ComponentProps<"div">) {
  const { marker } = useMapMarker();

  return createPortal(
    <div data-slot="marker-content" className={cn("relative cursor-pointer", className)} {...props}>
      {children ?? <MarkerDot />}
    </div>,
    marker.getElement(),
  );
}

export type MarkerPopupProps = Omit<PopupOptions, "className" | "closeButton"> & {
  children: ReactNode;
  className?: string;
  closeButton?: boolean;
};

export function MarkerPopup({ children, className, closeButton, ...options }: MarkerPopupProps) {
  const { marker } = useMapMarker();
  const { popup, container } = useMapPopup(options);

  useEffect(() => {
    marker.setPopup(popup);
    return () => {
      marker.setPopup(null);
    };
  }, [marker, popup]);

  return createPortal(
    <MapPopupContent className={className} closeButton={closeButton} onClose={() => popup.remove()}>
      {children}
    </MapPopupContent>,
    container,
  );
}

export type MarkerTooltipProps = Omit<PopupOptions, "className" | "closeButton" | "closeOnClick"> & {
  children: ReactNode;
  className?: string;
};

export function MarkerTooltip({ children, className, ...options }: MarkerTooltipProps) {
  const { marker } = useMapMarker();
  const { map } = useMap();
  const { popup, container } = useMapPopup(options);

  useEffect(() => {
    if (!map) return;
    const element = marker.getElement();
    const show = () => popup.setLngLat(marker.getLngLat()).addTo(map);
    const hide = () => popup.remove();
    element.addEventListener("mouseenter", show);
    element.addEventListener("mouseleave", hide);
    return () => {
      element.removeEventListener("mouseenter", show);
      element.removeEventListener("mouseleave", hide);
      popup.remove();
    };
  }, [map, marker, popup]);

  return createPortal(
    <div data-slot="marker-tooltip" className={cn(TOOLTIP_CLASS, className)}>
      {children}
    </div>,
    container,
  );
}

export const markerLabelVariants = cva("absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-2xs font-medium text-fg", {
  variants: {
    position: {
      top: "bottom-full mb-1",
      bottom: "top-full mt-1",
    },
  },
  defaultVariants: { position: "top" },
});

export function MarkerLabel({ className, position, ...props }: ComponentProps<"div"> & VariantProps<typeof markerLabelVariants>) {
  return <div data-slot="marker-label" className={cn(markerLabelVariants({ position }), className)} {...props} />;
}
