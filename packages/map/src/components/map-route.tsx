"use client";

import type { LineLayerSpecification } from "maplibre-gl";
import { useCallback, useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { MapMarker, type MapMarkerProps } from "@/components/map-marker";
import { useMap, useMapRoute } from "@/hooks/use-map";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapLayerPointer } from "@/hooks/use-map-layer-pointer";
import { useMapSource } from "@/hooks/use-map-source";
import { useRouteRaise } from "@/hooks/use-route-raise";
import { EMPTY_COORDINATES, ROUND_LINE_LAYOUT, ROUTE_OPACITY, ROUTE_WIDTH_PX } from "@/lib/constants/map";
import { RouteContext, type RouteContextValue } from "@/lib/contexts/map";
import { getPointAt, getTraveled, measureRoute, toLineFeature, toLinePaint } from "@/lib/helpers/map-route";
import type { MapCoordinates, RouteAnchor, RouteLineStyle } from "@/lib/types/map";

export type MapRouteProps = Partial<RouteLineStyle> & {
  coordinates: MapCoordinates[];
  id?: string;
  progress?: number;
  active?: boolean;
  interactive?: boolean;
  beforeId?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  children?: ReactNode;
};

export function MapRoute({
  coordinates: givenCoordinates,
  id: givenId,
  color,
  width = ROUTE_WIDTH_PX,
  opacity = ROUTE_OPACITY,
  dashArray,
  progress,
  active = false,
  interactive = true,
  beforeId,
  onClick,
  onMouseEnter,
  onMouseLeave,
  children,
}: MapRouteProps) {
  const { colors } = useMap();
  const autoId = useId();
  const id = givenId ?? autoId;
  const sourceId = `route-source-${id}`;
  const layerId = `route-layer-${id}`;
  const coordinates = givenCoordinates.length > 0 ? givenCoordinates : EMPTY_COORDINATES;
  const measure = useMemo(() => measureRoute(coordinates), [coordinates]);
  const data = useMemo(() => toLineFeature(coordinates), [coordinates]);
  const line = useMemo<RouteLineStyle>(
    () => ({ color: color ?? colors.primary, width, opacity, dashArray }),
    [color, colors.primary, width, opacity, dashArray],
  );
  const layer = useMemo<LineLayerSpecification>(
    () => ({ id: layerId, type: "line", source: sourceId, layout: ROUND_LINE_LAYOUT, paint: toLinePaint(line) }),
    [layerId, sourceId, line],
  );
  const childLayers = useRef<string[]>([]);

  const hasSource = useMapSource({ id: sourceId, data });
  const ready = useMapLayer({ layer, isReady: hasSource, beforeId });
  useRouteRaise({ layerId, childLayers, isActive: ready && active, beforeId });
  useMapLayerPointer({
    layerId,
    sourceId,
    isActive: ready && interactive,
    onEnter: onMouseEnter,
    onLeave: onMouseLeave,
    onClick,
  });

  const registerLayer = useCallback((childId: string) => {
    childLayers.current = [...childLayers.current, childId];
    return () => {
      childLayers.current = childLayers.current.filter((layerName) => layerName !== childId);
    };
  }, []);

  const context = useMemo<RouteContextValue>(() => {
    const pointAt = (at: RouteAnchor) => {
      if (at === "start") return coordinates[0] ?? null;
      if (at === "end") return coordinates.at(-1) ?? null;
      const fraction = at === "progress" ? progress : at;
      return fraction === undefined ? null : getPointAt({ coordinates, measure, fraction });
    };
    const traveled = getTraveled({ coordinates, measure, fraction: progress ?? 0 });
    return { id, ready, traveled, line, beforeId, pointAt, registerLayer };
  }, [id, ready, coordinates, measure, progress, line, beforeId, registerLayer]);

  return <RouteContext value={context}>{children}</RouteContext>;
}

export type RouteProgressProps = Partial<RouteLineStyle>;

export function RouteProgress({ color, width, opacity, dashArray }: RouteProgressProps) {
  const { id, ready, traveled, line, beforeId, registerLayer } = useMapRoute();
  const sourceId = `route-progress-source-${id}`;
  const layerId = `route-progress-layer-${id}`;
  const data = useMemo(() => toLineFeature(traveled), [traveled]);
  const layer = useMemo<LineLayerSpecification>(
    () => ({
      id: layerId,
      type: "line",
      source: sourceId,
      layout: ROUND_LINE_LAYOUT,
      paint: toLinePaint({
        color: color ?? line.color,
        width: width ?? line.width,
        opacity: opacity ?? line.opacity,
        dashArray,
      }),
    }),
    [layerId, sourceId, line, color, width, opacity, dashArray],
  );

  const hasSource = useMapSource({ id: sourceId, data });
  const isAdded = useMapLayer({ layer, isReady: hasSource && ready, beforeId });

  useEffect(() => (isAdded ? registerLayer(layerId) : undefined), [isAdded, layerId, registerLayer]);

  return null;
}

export type RouteMarkerProps = Omit<MapMarkerProps, "longitude" | "latitude"> & { at: RouteAnchor };

export function RouteMarker({ at, ...props }: RouteMarkerProps) {
  const { pointAt } = useMapRoute();
  const point = pointAt(at);
  if (!point) return null;
  return <MapMarker longitude={point[0]} latitude={point[1]} {...props} />;
}
