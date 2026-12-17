"use client";

import type { AddLayerObject } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLatest } from "@/hooks/use-map-latest";
import { getBeforeId, getChangedKeys, removeLayer } from "@/lib/helpers/map-layers";
import { resolvePaint } from "@/lib/helpers/map-theme";

type LayerStyle = { paint: Record<string, unknown>; layout: Record<string, unknown> };

const NO_STYLE: LayerStyle = { paint: {}, layout: {} };

export function useMapLayer({
  layer,
  isReady,
  beforeId,
}: {
  layer: AddLayerObject;
  isReady: boolean;
  beforeId?: string;
}): boolean {
  const { map, resolvedTheme } = useMap();
  const [isAdded, setIsAdded] = useState(false);
  const latest = useMapLatest({ layer, beforeId });
  const drawn = useRef<LayerStyle>(NO_STYLE);
  const { id } = layer;
  const paint = "paint" in layer ? layer.paint : undefined;
  const layout = "layout" in layer ? layer.layout : undefined;

  useEffect(() => {
    if (!map || !isReady) return;
    const resolved = resolvePaint({ paint: latest.current.layer, element: map.getContainer() });
    map.addLayer(resolved, getBeforeId({ map, beforeId: latest.current.beforeId }));
    drawn.current = NO_STYLE;
    setIsAdded(true);
    return () => {
      setIsAdded(false);
      removeLayer({ map, id });
    };
  }, [map, isReady, id, latest]);

  useEffect(() => {
    if (!map || !isAdded) return;
    const next = resolvePaint<LayerStyle>({
      paint: { paint: { ...paint }, layout: { ...layout } },
      element: map.getContainer(),
    });
    const previous = drawn.current;
    getChangedKeys({ previous: previous.paint, next: next.paint }).forEach((key) =>
      map.setPaintProperty(id, key as never, next.paint[key] as never),
    );
    getChangedKeys({ previous: previous.layout, next: next.layout }).forEach((key) =>
      map.setLayoutProperty(id, key as never, next.layout[key] as never),
    );
    drawn.current = next;
  }, [map, isAdded, id, paint, layout, resolvedTheme]);

  return isAdded;
}
