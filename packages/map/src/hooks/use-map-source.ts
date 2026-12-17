"use client";

import type { GeoJSONSource, GeoJSONSourceSpecification } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLatest } from "@/hooks/use-map-latest";
import { removeSource } from "@/lib/helpers/map-layers";

type SourceData = GeoJSONSourceSpecification["data"];

export function useMapSource({
  id,
  data,
  options,
}: {
  id: string;
  data: SourceData;
  options?: Omit<GeoJSONSourceSpecification, "type" | "data">;
}): boolean {
  const { map, isLoaded } = useMap();
  const [isReady, setIsReady] = useState(false);
  const latest = useMapLatest({ data, options });
  const drawnData = useRef<SourceData>(data);

  useEffect(() => {
    if (!map || !isLoaded) return;
    drawnData.current = latest.current.data;
    map.addSource(id, { type: "geojson", data: latest.current.data, ...latest.current.options });
    setIsReady(true);
    return () => {
      setIsReady(false);
      removeSource({ map, id });
    };
  }, [map, isLoaded, id, latest]);

  useEffect(() => {
    if (!map || !isReady || drawnData.current === data) return;
    drawnData.current = data;
    map.getSource<GeoJSONSource>(id)?.setData(data);
  }, [map, isReady, id, data]);

  return isReady;
}
