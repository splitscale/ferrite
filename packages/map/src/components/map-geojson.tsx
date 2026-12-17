"use client";

import type * as GeoJSON from "geojson";
import type { FillLayerSpecification, LineLayerSpecification } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapLayerPointer } from "@/hooks/use-map-layer-pointer";
import { useMapSource } from "@/hooks/use-map-source";
import { OUTLINE_WIDTH_PX } from "@/lib/constants/map";
import { mergeHoverPaint } from "@/lib/helpers/map-layers";
import type { MapFillPaint, MapGeoJSONData, MapGeoJSONEvent, MapLinePaint } from "@/lib/types/map";

export type MapGeoJSONProps<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> = {
  data: MapGeoJSONData<P>;
  id?: string;
  promoteId?: string;
  fillPaint?: MapFillPaint | false;
  linePaint?: MapLinePaint | false;
  fillHoverPaint?: MapFillPaint;
  interactive?: boolean;
  beforeId?: string;
  onClick?: (event: MapGeoJSONEvent<P>) => void;
  onHover?: (event: MapGeoJSONEvent<P> | null) => void;
};

export function MapGeoJSON<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties>({
  data,
  id: givenId,
  promoteId,
  fillPaint,
  linePaint,
  fillHoverPaint,
  interactive = false,
  beforeId,
  onClick,
  onHover,
}: MapGeoJSONProps<P>) {
  const { colors } = useMap();
  const autoId = useId();
  const id = givenId ?? autoId;
  const sourceId = `geojson-source-${id}`;
  const fillId = `geojson-fill-${id}`;
  const options = useMemo(() => (promoteId ? { promoteId } : undefined), [promoteId]);
  const fill = useMemo<FillLayerSpecification>(
    () => ({
      id: fillId,
      type: "fill",
      source: sourceId,
      paint: mergeHoverPaint<MapFillPaint>({ paint: { "fill-color": colors.land, ...(fillPaint || {}) }, hoverPaint: fillHoverPaint }),
    }),
    [fillId, sourceId, colors.land, fillPaint, fillHoverPaint],
  );
  const line = useMemo<LineLayerSpecification>(
    () => ({
      id: `geojson-line-${id}`,
      type: "line",
      source: sourceId,
      paint: { "line-color": colors.surface, "line-width": OUTLINE_WIDTH_PX, ...(linePaint || {}) },
    }),
    [id, sourceId, colors.surface, linePaint],
  );

  const hasSource = useMapSource({ id: sourceId, data, options });
  const hasFill = useMapLayer({ layer: fill, isReady: hasSource && fillPaint !== false, beforeId });
  useMapLayer({ layer: line, isReady: hasSource && linePaint !== false, beforeId });
  useMapLayerPointer({
    layerId: fillId,
    sourceId,
    isActive: hasFill && interactive,
    onEnter: (event) => onHover?.(event as unknown as MapGeoJSONEvent<P>),
    onLeave: () => onHover?.(null),
    onClick: (event) => onClick?.(event as unknown as MapGeoJSONEvent<P>),
  });

  return null;
}
