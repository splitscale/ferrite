"use client";

import { useCallback, useState } from "react";
import { useMap } from "@/hooks/use-map";
import { LOCATE_DURATION_MS, LOCATE_TIMEOUT_MS, LOCATE_ZOOM } from "@/lib/constants/map";
import type { MapPosition } from "@/lib/types/map";

export function useMapLocate({
  onLocate,
  onError,
}: {
  onLocate?: (position: MapPosition) => void;
  onError?: (error: GeolocationPositionError) => void;
}) {
  const { map } = useMap();
  const [isLocating, setIsLocating] = useState(false);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { longitude, latitude } }) => {
        setIsLocating(false);
        map?.flyTo({ center: [longitude, latitude], zoom: LOCATE_ZOOM, duration: LOCATE_DURATION_MS });
        onLocate?.({ longitude, latitude });
      },
      (error) => {
        setIsLocating(false);
        onError?.(error);
      },
      { timeout: LOCATE_TIMEOUT_MS },
    );
  }, [map, onLocate, onError]);

  return { locate, isLocating };
}
