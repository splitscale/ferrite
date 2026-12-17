"use client";

import type { PopupOptions } from "maplibre-gl";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cn } from "@splitscale/ferrite";
import { useMap } from "@/hooks/use-map";
import { useMapLatest } from "@/hooks/use-map-latest";
import { useMapPopup } from "@/hooks/use-map-popup";
import { POPUP_CLASS } from "@/lib/constants/map-styles";

export type MapPopupContentProps = {
  children: ReactNode;
  className?: string;
  closeButton?: boolean;
  onClose: () => void;
};

export function MapPopupContent({ children, className, closeButton = false, onClose }: MapPopupContentProps) {
  return (
    <div data-slot="map-popup" className={cn(POPUP_CLASS, closeButton && "pr-9", className)}>
      {closeButton ? (
        <Button variant="ghost" size="icon-sm" aria-label="Close popup" className="absolute top-1 right-1" onClick={onClose}>
          <X />
        </Button>
      ) : null}
      {children}
    </div>
  );
}

export type MapPopupProps = Omit<PopupOptions, "className" | "closeButton"> & {
  longitude: number;
  latitude: number;
  children: ReactNode;
  className?: string;
  closeButton?: boolean;
  onClose?: () => void;
};

export function MapPopup({ longitude, latitude, onClose, children, className, closeButton, ...options }: MapPopupProps) {
  const { map } = useMap();
  const { popup, container } = useMapPopup(options);
  const latest = useMapLatest(onClose);

  useEffect(() => {
    popup.setLngLat([longitude, latitude]);
  }, [popup, longitude, latitude]);

  useEffect(() => {
    if (!map) return;
    const handleClose = () => latest.current?.();
    popup.addTo(map);
    popup.on("close", handleClose);
    return () => {
      popup.off("close", handleClose);
      popup.remove();
    };
  }, [map, popup, latest]);

  return createPortal(
    <MapPopupContent className={className} closeButton={closeButton} onClose={() => popup.remove()}>
      {children}
    </MapPopupContent>,
    container,
  );
}
