"use client";

import { useId, useMemo } from "react";
import { useMapLines, type MapLinesOptions } from "@/hooks/use-map-lines";
import { toLineCollection } from "@/lib/helpers/map-operations";
import type { MapLineDatum } from "@/lib/types/map-operations";

export type MapLinesProps<T extends MapLineDatum = MapLineDatum> = MapLinesOptions<T> & { data: readonly T[]; id?: string };

export function MapLines<T extends MapLineDatum = MapLineDatum>({ data, id, ...options }: MapLinesProps<T>) {
  const autoId = useId();
  const collection = useMemo(() => toLineCollection(data), [data]);
  useMapLines<T>({ id: `lines-${id ?? autoId}`, data, collection, ...options });
  return null;
}
