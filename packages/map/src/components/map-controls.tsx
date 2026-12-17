"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Locate, Maximize, Minus, Plus } from "lucide-react";
import { useEffect, useRef, type ComponentProps } from "react";
import { Button, ButtonGroup, Spinner, cn } from "@splitscale/ferrite";
import { useMap } from "@/hooks/use-map";
import { useMapLocate } from "@/hooks/use-map-locate";
import { ZOOM_DURATION_MS } from "@/lib/constants/map";
import type { MapPosition } from "@/lib/types/map";

export const mapControlsVariants = cva("absolute z-10 flex flex-col gap-1.5", {
  variants: {
    position: {
      "top-left": "top-2 left-2",
      "top-right": "top-2 right-2",
      "bottom-left": "bottom-2 left-2",
      "bottom-right": "right-2 bottom-10",
    },
  },
  defaultVariants: { position: "bottom-right" },
});

export function MapControlButton(props: ComponentProps<typeof Button>) {
  return <Button data-slot="map-control-button" size="icon" {...props} />;
}

function MapCompassIcon() {
  const { map } = useMap();
  const iconRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const icon = iconRef.current;
    if (!map || !icon) return;
    const rotate = () => {
      icon.style.transform = `rotateX(${map.getPitch()}deg) rotateZ(${-map.getBearing()}deg)`;
    };
    rotate();
    map.on("rotate", rotate);
    map.on("pitch", rotate);
    return () => {
      map.off("rotate", rotate);
      map.off("pitch", rotate);
    };
  }, [map]);

  return (
    <svg ref={iconRef} viewBox="0 0 24 24" aria-hidden className="transform-3d">
      <path d="M12 1 18 12H6Z" className="fill-danger" />
      <path d="M12 23 18 12H6Z" className="fill-fg-muted" />
    </svg>
  );
}

export type MapControlsProps = ComponentProps<"div"> &
  VariantProps<typeof mapControlsVariants> & {
    showZoom?: boolean;
    showCompass?: boolean;
    showLocate?: boolean;
    showFullscreen?: boolean;
    onLocate?: (position: MapPosition) => void;
    onLocateError?: (error: GeolocationPositionError) => void;
  };

export function MapControls({
  position,
  showZoom = true,
  showCompass = false,
  showLocate = false,
  showFullscreen = false,
  onLocate,
  onLocateError,
  className,
  children,
  ...props
}: MapControlsProps) {
  const { map } = useMap();
  const { locate, isLocating } = useMapLocate({ onLocate, onError: onLocateError });
  const zoomBy = (delta: number) => map?.zoomTo(map.getZoom() + delta, { duration: ZOOM_DURATION_MS });
  const toggleFullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : map?.getContainer().requestFullscreen();

  return (
    <div data-slot="map-controls" className={cn(mapControlsVariants({ position }), className)} {...props}>
      {showZoom ? (
        <ButtonGroup orientation="vertical" aria-label="Zoom">
          <MapControlButton aria-label="Zoom in" onClick={() => zoomBy(1)}>
            <Plus />
          </MapControlButton>
          <MapControlButton aria-label="Zoom out" onClick={() => zoomBy(-1)}>
            <Minus />
          </MapControlButton>
        </ButtonGroup>
      ) : null}
      {showCompass ? (
        <MapControlButton aria-label="Reset bearing to north" onClick={() => map?.resetNorthPitch({ duration: ZOOM_DURATION_MS })}>
          <MapCompassIcon />
        </MapControlButton>
      ) : null}
      {showLocate ? (
        <MapControlButton aria-label="Find my location" disabled={isLocating} onClick={locate}>
          {isLocating ? <Spinner size="sm" aria-label="Locating" /> : <Locate />}
        </MapControlButton>
      ) : null}
      {showFullscreen ? (
        <MapControlButton aria-label="Toggle fullscreen" onClick={toggleFullscreen}>
          <Maximize />
        </MapControlButton>
      ) : null}
      {children}
    </div>
  );
}
