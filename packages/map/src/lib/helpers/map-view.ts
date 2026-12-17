import type { Map as MapLibreMap } from "maplibre-gl";
import type { MapStyleOption, MapViewport } from "@/lib/types/map";

export function isSameStyle({ current, next }: { current: MapStyleOption; next: MapStyleOption }): boolean {
  return current === next || (typeof next === "object" && JSON.stringify(current) === JSON.stringify(next));
}

export function getViewport(map: MapLibreMap): MapViewport {
  const { lng, lat } = map.getCenter();
  return { center: [lng, lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
}

export function mergeViewport({ current, next }: { current: MapViewport; next: Partial<MapViewport> }): MapViewport | null {
  const merged = { ...current, ...next };
  const isSame =
    merged.center[0] === current.center[0] &&
    merged.center[1] === current.center[1] &&
    merged.zoom === current.zoom &&
    merged.bearing === current.bearing &&
    merged.pitch === current.pitch;
  return isSame ? null : merged;
}
