"use client";

import { useId, useMemo } from "react";
import { useMapLayer, useMapSource } from "@splitscale/ferrite-map";
import { EARTHQUAKES_URL } from "@/lib/constants/heatmap";
import { getHeatLayer, getPointLayer } from "@/lib/helpers/heatmap";

export function EarthquakeLayers() {
  const id = useId();
  const sourceId = `earthquakes-${id}`;
  const heatLayer = useMemo(() => getHeatLayer(sourceId), [sourceId]);
  const pointLayer = useMemo(() => getPointLayer(sourceId), [sourceId]);

  const isReady = useMapSource({ id: sourceId, data: EARTHQUAKES_URL });
  const hasHeat = useMapLayer({ layer: heatLayer, isReady });
  useMapLayer({ layer: pointLayer, isReady: hasHeat });

  return null;
}
