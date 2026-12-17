"use client";

import { useEffect, type RefObject } from "react";
import { useMap } from "@/hooks/use-map";
import { getBeforeId } from "@/lib/helpers/map-layers";

export function useRouteRaise({
  layerId,
  childLayers,
  isActive,
  beforeId,
}: {
  layerId: string;
  childLayers: RefObject<string[]>;
  isActive: boolean;
  beforeId?: string;
}): void {
  const { map } = useMap();

  useEffect(() => {
    if (!map || !isActive) return;
    let knownLayers = "";

    const raise = () => {
      const order = map.getLayersOrder();
      const layers = [...order].sort().join("|");
      if (layers === knownLayers) return;
      knownLayers = layers;
      const owned = [layerId, ...childLayers.current].filter((id) => map.getLayer(id));
      const before = getBeforeId({ map, beforeId });
      const limit = before ? order.indexOf(before) : order.length;
      const top = order.slice(Math.max(0, limit - owned.length), limit);
      if (owned.every((id, index) => top[index] === id)) return;
      owned.forEach((id) => map.moveLayer(id, before));
    };

    raise();
    map.on("styledata", raise);
    return () => {
      map.off("styledata", raise);
    };
  }, [map, isActive, layerId, childLayers, beforeId]);
}
