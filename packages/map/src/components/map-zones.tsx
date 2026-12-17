"use client";

import type { FillLayerSpecification, LineLayerSpecification } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapLayerPointer } from "@/hooks/use-map-layer-pointer";
import { useMapSource } from "@/hooks/use-map-source";
import { OUTLINE_WIDTH_PX, SELECTED_OUTLINE_WIDTH_PX, ZONE_OPACITY } from "@/lib/constants/map";
import { mergeHoverPaint } from "@/lib/helpers/map-layers";
import { toZoneCollection } from "@/lib/helpers/map-operations";
import { isSelected } from "@/lib/helpers/map-paint";
import type { MapFillPaint, MapLinePaint } from "@/lib/types/map";
import type { MapZoneDatum } from "@/lib/types/map-operations";

const ZONE_SOURCE_OPTIONS = { promoteId: "id" };
const NOTHING_SELECTED: readonly (string | number)[] = [];

export type MapZonesProps<T extends MapZoneDatum = MapZoneDatum> = {
  data: readonly T[];
  id?: string;
  color?: MapLinePaint["line-color"];
  fillPaint?: MapFillPaint;
  linePaint?: MapLinePaint;
  fillHoverPaint?: MapFillPaint;
  selectedIds?: readonly (string | number)[];
  interactive?: boolean;
  beforeId?: string;
  onClick?: (zone: T) => void;
  onHover?: (zone: T | null) => void;
};

export function MapZones<T extends MapZoneDatum = MapZoneDatum>({
  data,
  id: givenId,
  color = "var(--frte-intent-primary)",
  fillPaint,
  linePaint,
  fillHoverPaint,
  selectedIds = NOTHING_SELECTED,
  interactive = true,
  beforeId,
  onClick,
  onHover,
}: MapZonesProps<T>) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const sourceId = `zones-source-${id}`;
  const fillId = `zones-fill-${id}`;
  const collection = useMemo(() => toZoneCollection(data), [data]);
  const fillLayer = useMemo<FillLayerSpecification>(
    () => ({
      id: fillId,
      type: "fill",
      source: sourceId,
      paint: mergeHoverPaint<MapFillPaint>({
        paint: { "fill-color": color, "fill-opacity": ZONE_OPACITY, "fill-antialias": false, ...fillPaint },
        hoverPaint: fillHoverPaint,
      }),
    }),
    [fillId, sourceId, color, fillPaint, fillHoverPaint],
  );
  const lineLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: `zones-line-${id}`,
      type: "line",
      source: sourceId,
      layout: { "line-join": "round" },
      paint: {
        "line-color": color,
        "line-width": ["case", isSelected(selectedIds), SELECTED_OUTLINE_WIDTH_PX, OUTLINE_WIDTH_PX],
        ...linePaint,
      },
    }),
    [id, sourceId, color, selectedIds, linePaint],
  );

  const hasSource = useMapSource({ id: sourceId, data: collection, options: ZONE_SOURCE_OPTIONS });
  const hasFill = useMapLayer({ layer: fillLayer, isReady: hasSource, beforeId });
  useMapLayer({ layer: lineLayer, isReady: hasFill, beforeId });

  const findZone = (featureId: string | number | undefined) => data.find((zone) => String(zone.id) === String(featureId));
  useMapLayerPointer({
    layerId: fillId,
    sourceId,
    isActive: hasFill && interactive,
    onEnter: ({ feature }) => onHover?.(findZone(feature.id) ?? null),
    onLeave: () => onHover?.(null),
    onClick: ({ feature }) => {
      const zone = findZone(feature.id);
      if (zone) onClick?.(zone);
    },
  });

  return null;
}
