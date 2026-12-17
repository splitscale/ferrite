"use client";

import { useEffect, useState } from "react";
import { useMap } from "@/hooks/use-map";
import { SCALE_MAX_WIDTH_PX } from "@/lib/constants/map";
import { getScale } from "@/lib/helpers/map-operations";
import type { MapScaleUnit } from "@/lib/types/map-operations";

export function useMapScale(unit: MapScaleUnit) {
  const { map } = useMap();
  const [metersPerPixel, setMetersPerPixel] = useState<number | null>(null);

  useEffect(() => {
    if (!map) return;
    const measure = () => {
      const { clientWidth, clientHeight } = map.getContainer();
      const left = map.unproject([clientWidth / 2 - SCALE_MAX_WIDTH_PX / 2, clientHeight / 2]);
      const right = map.unproject([clientWidth / 2 + SCALE_MAX_WIDTH_PX / 2, clientHeight / 2]);
      setMetersPerPixel(left.distanceTo(right) / SCALE_MAX_WIDTH_PX);
    };
    measure();
    map.on("move", measure);
    map.on("resize", measure);
    return () => {
      map.off("move", measure);
      map.off("resize", measure);
    };
  }, [map]);

  return metersPerPixel ? getScale({ metersPerPixel, maxWidth: SCALE_MAX_WIDTH_PX, unit }) : null;
}
