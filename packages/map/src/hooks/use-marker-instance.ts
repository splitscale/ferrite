"use client";

import type { Marker, MarkerOptions } from "maplibre-gl";
import { useEffect, useState } from "react";
import { useMap, useMapLibrary } from "@/hooks/use-map";
import { useMapLatest } from "@/hooks/use-map-latest";
import type { MapPosition } from "@/lib/types/map";

const NO_OFFSET: [number, number] = [0, 0];

export type MarkerHandlers = {
  onClick?: (event: MouseEvent) => void;
  onMouseEnter?: (event: MouseEvent) => void;
  onMouseLeave?: (event: MouseEvent) => void;
  onDragStart?: (position: MapPosition) => void;
  onDrag?: (position: MapPosition) => void;
  onDragEnd?: (position: MapPosition) => void;
};

export function useMarkerInstance({
  longitude,
  latitude,
  options,
  handlers,
}: MapPosition & { options: Omit<MarkerOptions, "element">; handlers: MarkerHandlers }): Marker {
  const { map } = useMap();
  const library = useMapLibrary();
  const latest = useMapLatest(handlers);
  const [marker] = useState(() =>
    new library.Marker({ ...options, element: document.createElement("div") }).setLngLat([longitude, latitude]),
  );
  const { draggable = false, offset = NO_OFFSET, rotation = 0, rotationAlignment = "auto", pitchAlignment = "auto" } = options;

  useEffect(() => {
    if (!map) return;
    const element = marker.getElement();
    const getPosition = () => ({ longitude: marker.getLngLat().lng, latitude: marker.getLngLat().lat });
    const onClick = (event: MouseEvent) => latest.current.onClick?.(event);
    const onMouseEnter = (event: MouseEvent) => latest.current.onMouseEnter?.(event);
    const onMouseLeave = (event: MouseEvent) => latest.current.onMouseLeave?.(event);
    const onDragStart = () => latest.current.onDragStart?.(getPosition());
    const onDrag = () => latest.current.onDrag?.(getPosition());
    const onDragEnd = () => latest.current.onDragEnd?.(getPosition());
    element.addEventListener("click", onClick);
    element.addEventListener("mouseenter", onMouseEnter);
    element.addEventListener("mouseleave", onMouseLeave);
    marker.on("dragstart", onDragStart);
    marker.on("drag", onDrag);
    marker.on("dragend", onDragEnd);
    marker.addTo(map);
    return () => {
      element.removeEventListener("click", onClick);
      element.removeEventListener("mouseenter", onMouseEnter);
      element.removeEventListener("mouseleave", onMouseLeave);
      marker.off("dragstart", onDragStart);
      marker.off("drag", onDrag);
      marker.off("dragend", onDragEnd);
      marker.remove();
    };
  }, [map, marker, latest]);

  useEffect(() => {
    marker.setLngLat([longitude, latitude]);
  }, [marker, longitude, latitude]);

  useEffect(() => {
    marker.setDraggable(draggable);
    marker.setOffset(offset);
    marker.setRotation(rotation);
    marker.setRotationAlignment(rotationAlignment);
    marker.setPitchAlignment(pitchAlignment);
  }, [marker, draggable, offset, rotation, rotationAlignment, pitchAlignment]);

  return marker;
}
