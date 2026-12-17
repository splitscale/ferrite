"use client";

import type { LineLayerSpecification } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapLayerPointer } from "@/hooks/use-map-layer-pointer";
import { useMapSource } from "@/hooks/use-map-source";
import { ARC_CURVATURE, ARC_OPACITY, ARC_SAMPLES, ARC_WIDTH_PX, ROUND_LINE_LAYOUT } from "@/lib/constants/map";
import { getArcHitWidth, toArcCollection } from "@/lib/helpers/map-arc";
import { mergeHoverPaint } from "@/lib/helpers/map-layers";
import type { MapArcDatum, MapArcEvent, MapLineLayout, MapLinePaint, MapPointerEvent } from "@/lib/types/map";

const ARC_SOURCE_OPTIONS = { promoteId: "id" };

export type MapArcProps<T extends MapArcDatum = MapArcDatum> = {
  data: T[];
  id?: string;
  curvature?: number;
  samples?: number;
  paint?: MapLinePaint;
  layout?: MapLineLayout;
  hoverPaint?: MapLinePaint;
  interactive?: boolean;
  beforeId?: string;
  onClick?: (event: MapArcEvent<T>) => void;
  onHover?: (event: MapArcEvent<T> | null) => void;
};

export function MapArc<T extends MapArcDatum = MapArcDatum>({
  data,
  id: givenId,
  curvature = ARC_CURVATURE,
  samples = ARC_SAMPLES,
  paint,
  layout,
  hoverPaint,
  interactive = true,
  beforeId,
  onClick,
  onHover,
}: MapArcProps<T>) {
  const { colors } = useMap();
  const autoId = useId();
  const id = givenId ?? autoId;
  const sourceId = `arc-source-${id}`;
  const hitId = `arc-hit-layer-${id}`;
  const collection = useMemo(() => toArcCollection({ arcs: data, curvature, samples }), [data, curvature, samples]);
  const hitLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: hitId,
      type: "line",
      source: sourceId,
      layout: ROUND_LINE_LAYOUT,
      paint: { "line-color": "transparent", "line-width": getArcHitWidth(paint?.["line-width"] ?? ARC_WIDTH_PX) },
    }),
    [hitId, sourceId, paint],
  );
  const layer = useMemo<LineLayerSpecification>(
    () => ({
      id: `arc-layer-${id}`,
      type: "line",
      source: sourceId,
      layout: { ...ROUND_LINE_LAYOUT, ...layout },
      paint: mergeHoverPaint<MapLinePaint>({
        paint: { "line-color": colors.primary, "line-width": ARC_WIDTH_PX, "line-opacity": ARC_OPACITY, ...paint },
        hoverPaint,
      }),
    }),
    [id, sourceId, colors.primary, paint, layout, hoverPaint],
  );

  const hasSource = useMapSource({ id: sourceId, data: collection, options: ARC_SOURCE_OPTIONS });
  const hasHitLayer = useMapLayer({ layer: hitLayer, isReady: hasSource, beforeId });
  useMapLayer({ layer, isReady: hasSource, beforeId });

  const toArcEvent = ({ feature, ...event }: MapPointerEvent & { feature: { id?: string | number } }): MapArcEvent<T> | null => {
    const arc = data.find((datum) => String(datum.id) === String(feature.id));
    return arc ? { arc, ...event } : null;
  };
  useMapLayerPointer({
    layerId: hitId,
    sourceId,
    isActive: hasHitLayer && interactive,
    onEnter: (event) => onHover?.(toArcEvent(event)),
    onLeave: () => onHover?.(null),
    onClick: (event) => {
      const clicked = toArcEvent(event);
      if (clicked) onClick?.(clicked);
    },
  });

  return null;
}
