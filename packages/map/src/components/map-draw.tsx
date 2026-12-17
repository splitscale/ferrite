"use client";

import type { CircleLayerSpecification, FillLayerSpecification, LineLayerSpecification } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMapDraw, type MapDrawHandlers } from "@/hooks/use-map-draw";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapSource } from "@/hooks/use-map-source";
import { POINT_RADIUS_PX, POINT_STROKE_PX, SELECTED_OUTLINE_WIDTH_PX, ZONE_OPACITY } from "@/lib/constants/map";
import { toDraftCollection } from "@/lib/helpers/map-operations";

const DRAFT_COLOR = "var(--frte-intent-primary)";

export type MapDrawProps = MapDrawHandlers;

export function MapDraw(props: MapDrawProps) {
  const { points, cursor } = useMapDraw(props);
  const id = useId();
  const source = `draw-source-${id}`;
  const collection = useMemo(() => toDraftCollection({ points, cursor }), [points, cursor]);
  const fillLayer = useMemo<FillLayerSpecification>(
    () => ({ id: `draw-fill-${id}`, type: "fill", source, paint: { "fill-color": DRAFT_COLOR, "fill-opacity": ZONE_OPACITY } }),
    [id, source],
  );
  const lineLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: `draw-line-${id}`,
      type: "line",
      source,
      paint: { "line-color": DRAFT_COLOR, "line-width": SELECTED_OUTLINE_WIDTH_PX, "line-dasharray": [2, 1] },
    }),
    [id, source],
  );
  const vertexLayer = useMemo<CircleLayerSpecification>(
    () => ({
      id: `draw-vertex-${id}`,
      type: "circle",
      source,
      filter: ["==", ["geometry-type"], "Point"],
      paint: {
        "circle-color": "var(--frte-surface-raised)",
        "circle-radius": POINT_RADIUS_PX,
        "circle-stroke-color": DRAFT_COLOR,
        "circle-stroke-width": POINT_STROKE_PX,
      },
    }),
    [id, source],
  );

  const hasSource = useMapSource({ id: source, data: collection });
  const hasFill = useMapLayer({ layer: fillLayer, isReady: hasSource });
  const hasLine = useMapLayer({ layer: lineLayer, isReady: hasFill });
  useMapLayer({ layer: vertexLayer, isReady: hasLine });

  return null;
}
