"use client";

import type { MapGeoJSONFeature, MapLayerMouseEvent } from "maplibre-gl";
import { useEffect } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLatest } from "@/hooks/use-map-latest";
import { isMapAlive } from "@/lib/helpers/map-layers";
import type { MapPointerEvent } from "@/lib/types/map";

type FeatureEvent = MapPointerEvent & { feature: MapGeoJSONFeature };

type PointerHandlers = {
  onEnter?: (event: FeatureEvent) => void;
  onLeave?: () => void;
  onClick?: (event: FeatureEvent) => void;
};

export function useMapLayerPointer({
  layerId,
  sourceId,
  isActive,
  ...handlers
}: PointerHandlers & { layerId: string; sourceId: string; isActive: boolean }): void {
  const { map } = useMap();
  const latest = useMapLatest(handlers);

  useEffect(() => {
    if (!map || !isActive) return;
    let hoveredId: string | number | null = null;

    const setHover = (next: string | number | null) => {
      const hasSource = isMapAlive(map) && Boolean(map.getSource(sourceId));
      if (hoveredId !== null && hasSource) map.setFeatureState({ source: sourceId, id: hoveredId }, { hover: false });
      if (next !== null && hasSource) map.setFeatureState({ source: sourceId, id: next }, { hover: true });
      hoveredId = next;
    };
    const toEvent = (event: MapLayerMouseEvent): FeatureEvent | null => {
      const feature = event.features?.[0];
      if (!feature) return null;
      return { feature, longitude: event.lngLat.lng, latitude: event.lngLat.lat, originalEvent: event };
    };
    const onMouseMove = (event: MapLayerMouseEvent) => {
      const entered = toEvent(event);
      if (!entered) return;
      map.getCanvas().style.cursor = "pointer";
      const id = entered.feature.id ?? null;
      if (id !== null && id === hoveredId) return;
      setHover(id);
      latest.current.onEnter?.(entered);
    };
    const onMouseLeave = () => {
      setHover(null);
      map.getCanvas().style.cursor = "";
      latest.current.onLeave?.();
    };
    const onClick = (event: MapLayerMouseEvent) => {
      const clicked = toEvent(event);
      if (clicked) latest.current.onClick?.(clicked);
    };

    map.on("mousemove", layerId, onMouseMove);
    map.on("mouseleave", layerId, onMouseLeave);
    map.on("click", layerId, onClick);
    return () => {
      map.off("mousemove", layerId, onMouseMove);
      map.off("mouseleave", layerId, onMouseLeave);
      map.off("click", layerId, onClick);
      setHover(null);
      map.getCanvas().style.cursor = "";
    };
  }, [map, isActive, layerId, sourceId, latest]);
}
