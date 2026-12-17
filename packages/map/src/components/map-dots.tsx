"use client";

import type * as GeoJSON from "geojson";
import type { FillLayerSpecification } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapSource } from "@/hooks/use-map-source";
import { DOT_SIZE_RATIO, DOT_SPACING_DEGREES } from "@/lib/constants/map";
import { toDotCollection } from "@/lib/helpers/map-dots";
import type { MapFillPaint } from "@/lib/types/map";

const DOT_SOURCE_OPTIONS = { tolerance: 0 };

export type MapDotsProps<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> = {
  data: GeoJSON.FeatureCollection<GeoJSON.Geometry, P>;
  id?: string;
  spacing?: number;
  size?: number;
  paint?: MapFillPaint;
  beforeId?: string;
};

export function MapDots<P extends GeoJSON.GeoJsonProperties>({
  data,
  id: givenId,
  spacing = DOT_SPACING_DEGREES,
  size = DOT_SIZE_RATIO,
  paint,
  beforeId,
}: MapDotsProps<P>) {
  const { isGlobe, colors } = useMap();
  const autoId = useId();
  const id = givenId ?? autoId;
  const sourceId = `dots-source-${id}`;
  const dots = useMemo(() => toDotCollection({ data, spacing, size, isGlobe }), [data, spacing, size, isGlobe]);
  const layer = useMemo<FillLayerSpecification>(
    () => ({ id: `dots-layer-${id}`, type: "fill", source: sourceId, paint: { "fill-color": colors.land, ...paint } }),
    [id, sourceId, colors.land, paint],
  );

  const hasSource = useMapSource({ id: sourceId, data: dots, options: DOT_SOURCE_OPTIONS });
  useMapLayer({ layer, isReady: hasSource, beforeId });

  return null;
}
