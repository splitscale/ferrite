"use client";

import { useId, useMemo } from "react";
import { useMapLines, type MapLinesOptions } from "@/hooks/use-map-lines";
import { ARC_CURVATURE, ARC_SAMPLES } from "@/lib/constants/map";
import { toArcCollection } from "@/lib/helpers/map-arc";
import type { MapArcDatum, MapArcEvent, MapPointerEvent } from "@/lib/types/map";

export type MapArcProps<T extends MapArcDatum = MapArcDatum> = Omit<MapLinesOptions<T>, "onClick" | "onHover"> & {
  data: T[];
  id?: string;
  curvature?: number;
  samples?: number;
  onClick?: (event: MapArcEvent<T>) => void;
  onHover?: (event: MapArcEvent<T> | null) => void;
};

export function MapArc<T extends MapArcDatum = MapArcDatum>({
  data,
  id: givenId,
  curvature = ARC_CURVATURE,
  samples = ARC_SAMPLES,
  onClick,
  onHover,
  ...options
}: MapArcProps<T>) {
  const autoId = useId();
  const collection = useMemo(() => toArcCollection({ arcs: data, curvature, samples }), [data, curvature, samples]);
  const toArcEvent = ({ datum, ...event }: MapPointerEvent & { datum: T }): MapArcEvent<T> => ({ arc: datum, ...event });

  useMapLines<T>({
    id: `arc-${givenId ?? autoId}`,
    data,
    collection,
    onClick: (event) => onClick?.(toArcEvent(event)),
    onHover: (event) => onHover?.(event && toArcEvent(event)),
    ...options,
  });

  return null;
}
