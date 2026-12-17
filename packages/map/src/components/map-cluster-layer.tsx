"use client";

import type * as GeoJSON from "geojson";
import type { GeoJSONSource } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapLayerPointer } from "@/hooks/use-map-layer-pointer";
import { useMapSource } from "@/hooks/use-map-source";
import { CLUSTER_MAX_ZOOM, CLUSTER_RADIUS_PX, CLUSTER_THRESHOLDS } from "@/lib/constants/map";
import { getClusterCountLayer, getClusterLayer, getPointLayer, toNearestCopy } from "@/lib/helpers/map-cluster";
import type { MapCoordinates } from "@/lib/types/map";

export type MapClusterEvent = {
  clusterId: number;
  coordinates: MapCoordinates;
  pointCount: number;
};

export type MapPointEvent<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> = {
  feature: GeoJSON.Feature<GeoJSON.Point, P>;
  coordinates: MapCoordinates;
};

export type MapClusterLayerProps<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties> = {
  data: string | GeoJSON.FeatureCollection<GeoJSON.Point, P>;
  clusterMaxZoom?: number;
  clusterRadius?: number;
  clusterColors?: [string, string, string];
  clusterThresholds?: [number, number];
  pointColor?: string;
  font?: string[];
  onPointClick?: (event: MapPointEvent<P>) => void;
  onClusterClick?: (event: MapClusterEvent) => void;
};

export function MapClusterLayer<P extends GeoJSON.GeoJsonProperties = GeoJSON.GeoJsonProperties>({
  data,
  clusterMaxZoom = CLUSTER_MAX_ZOOM,
  clusterRadius = CLUSTER_RADIUS_PX,
  clusterColors,
  clusterThresholds: thresholds = CLUSTER_THRESHOLDS,
  pointColor,
  font,
  onPointClick,
  onClusterClick,
}: MapClusterLayerProps<P>) {
  const { map, colors } = useMap();
  const id = useId();
  const sourceId = `cluster-source-${id}`;
  const clusterId = `clusters-${id}`;
  const pointId = `cluster-point-${id}`;
  const options = useMemo(() => ({ cluster: true, clusterMaxZoom, clusterRadius }), [clusterMaxZoom, clusterRadius]);
  const clusterLayer = useMemo(
    () =>
      getClusterLayer({
        id: clusterId,
        sourceId,
        colors,
        clusterColors: clusterColors ?? [colors.primary, colors.primaryHover, colors.primaryActive],
        thresholds,
      }),
    [clusterId, sourceId, colors, clusterColors, thresholds],
  );
  const countLayer = useMemo(
    () => getClusterCountLayer({ id: `cluster-count-${id}`, sourceId, colors, font }),
    [id, sourceId, colors, font],
  );
  const pointLayer = useMemo(
    () => getPointLayer({ id: pointId, sourceId, colors, pointColor: pointColor ?? colors.primary }),
    [pointId, sourceId, colors, pointColor],
  );

  const hasSource = useMapSource({ id: sourceId, data, options });
  const hasClusters = useMapLayer({ layer: clusterLayer, isReady: hasSource });
  useMapLayer({ layer: countLayer, isReady: hasClusters });
  const hasPoints = useMapLayer({ layer: pointLayer, isReady: hasSource });

  const zoomTo = async ({ clusterId: cluster, coordinates }: MapClusterEvent) => {
    const zoom = await map?.getSource<GeoJSONSource>(sourceId)?.getClusterExpansionZoom(cluster);
    if (zoom !== undefined) map?.easeTo({ center: coordinates, zoom });
  };
  useMapLayerPointer({
    layerId: clusterId,
    sourceId,
    isActive: hasClusters,
    onClick: ({ feature }) => {
      const event = {
        clusterId: Number(feature.properties.cluster_id),
        pointCount: Number(feature.properties.point_count),
        coordinates: (feature.geometry as GeoJSON.Point).coordinates as MapCoordinates,
      };
      if (onClusterClick) onClusterClick(event);
      else void zoomTo(event);
    },
  });
  useMapLayerPointer({
    layerId: pointId,
    sourceId,
    isActive: hasPoints && onPointClick !== undefined,
    onClick: ({ feature, longitude }) => {
      const coordinates = (feature.geometry as GeoJSON.Point).coordinates as MapCoordinates;
      onPointClick?.({
        feature: feature as unknown as GeoJSON.Feature<GeoJSON.Point, P>,
        coordinates: toNearestCopy({ coordinates, longitude }),
      });
    },
  });

  return null;
}
