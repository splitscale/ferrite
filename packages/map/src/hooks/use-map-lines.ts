"use client";

import type * as GeoJSON from "geojson";
import type { LineLayerSpecification } from "maplibre-gl";
import { useMemo } from "react";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapLayerPointer } from "@/hooks/use-map-layer-pointer";
import { useMapSource } from "@/hooks/use-map-source";
import { ARC_OPACITY, ARC_WIDTH_PX, ROUND_LINE_LAYOUT, SELECTED_CASING_PX } from "@/lib/constants/map";
import { getArcHitWidth } from "@/lib/helpers/map-arc";
import { mergeHoverPaint } from "@/lib/helpers/map-layers";
import { isSelected } from "@/lib/helpers/map-paint";
import type { MapLineLayout, MapLinePaint, MapPointerEvent } from "@/lib/types/map";

const LINE_SOURCE_OPTIONS = { promoteId: "id" };
const NOTHING_SELECTED: readonly (string | number)[] = [];

export type MapLinesOptions<T> = {
  paint?: MapLinePaint;
  layout?: MapLineLayout;
  hoverPaint?: MapLinePaint;
  selectedIds?: readonly (string | number)[];
  interactive?: boolean;
  beforeId?: string;
  onClick?: (event: MapPointerEvent & { datum: T }) => void;
  onHover?: (event: (MapPointerEvent & { datum: T }) | null) => void;
};

export function useMapLines<T extends { id: string | number }>({
  id,
  data,
  collection,
  paint,
  layout,
  hoverPaint,
  selectedIds = NOTHING_SELECTED,
  interactive = true,
  beforeId,
  onClick,
  onHover,
}: MapLinesOptions<T> & { id: string; data: readonly T[]; collection: GeoJSON.FeatureCollection }): void {
  const sourceId = `${id}-source`;
  const hitId = `${id}-hit`;
  const width = paint?.["line-width"] ?? ARC_WIDTH_PX;
  const hitLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: hitId,
      type: "line",
      source: sourceId,
      layout: ROUND_LINE_LAYOUT,
      paint: { "line-color": "transparent", "line-width": getArcHitWidth(width) },
    }),
    [hitId, sourceId, width],
  );
  const casingLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: `${id}-casing`,
      type: "line",
      source: sourceId,
      layout: ROUND_LINE_LAYOUT,
      paint: {
        "line-color": "var(--frte-text)",
        "line-width": (typeof width === "number" ? width : ARC_WIDTH_PX) + SELECTED_CASING_PX,
        "line-opacity": ["case", isSelected(selectedIds), 1, 0],
      },
    }),
    [id, sourceId, width, selectedIds],
  );
  const lineLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: `${id}-line`,
      type: "line",
      source: sourceId,
      layout: { ...ROUND_LINE_LAYOUT, ...layout },
      paint: mergeHoverPaint<MapLinePaint>({
        paint: { "line-color": "var(--frte-intent-primary)", "line-width": ARC_WIDTH_PX, "line-opacity": ARC_OPACITY, ...paint },
        hoverPaint,
      }),
    }),
    [id, sourceId, paint, layout, hoverPaint],
  );

  const hasSource = useMapSource({ id: sourceId, data: collection, options: LINE_SOURCE_OPTIONS });
  const hasHit = useMapLayer({ layer: hitLayer, isReady: hasSource, beforeId });
  const hasCasing = useMapLayer({ layer: casingLayer, isReady: hasHit, beforeId });
  useMapLayer({ layer: lineLayer, isReady: hasCasing, beforeId });

  const toEvent = ({ feature, ...event }: MapPointerEvent & { feature: { id?: string | number } }) => {
    const datum = data.find((candidate) => String(candidate.id) === String(feature.id));
    return datum ? { datum, ...event } : null;
  };
  useMapLayerPointer({
    layerId: hitId,
    sourceId,
    isActive: hasHit && interactive,
    onEnter: (event) => onHover?.(toEvent(event)),
    onLeave: () => onHover?.(null),
    onClick: (event) => {
      const clicked = toEvent(event);
      if (clicked) onClick?.(clicked);
    },
  });
}
