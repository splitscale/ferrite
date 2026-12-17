import type * as MapLibreGL from "maplibre-gl";

type PaintRecord = Record<string, unknown>;

export function isMapAlive(map: MapLibreGL.Map): boolean {
  return Boolean(map.style);
}

export function getBeforeId({ map, beforeId }: { map: MapLibreGL.Map; beforeId: string | undefined }): string | undefined {
  return beforeId && map.getLayer(beforeId) ? beforeId : undefined;
}

export function removeLayer({ map, id }: { map: MapLibreGL.Map; id: string }): void {
  if (isMapAlive(map) && map.getLayer(id)) map.removeLayer(id);
}

export function removeSource({ map, id }: { map: MapLibreGL.Map; id: string }): void {
  if (!isMapAlive(map) || !map.getSource(id)) return;
  const layers = map.getStyle()?.layers ?? [];
  layers.filter((layer) => "source" in layer && layer.source === id).forEach((layer) => map.removeLayer(layer.id));
  map.removeSource(id);
}

export function getChangedKeys({ previous, next }: { previous: PaintRecord; next: PaintRecord }): string[] {
  const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);
  return [...keys].filter((key) => previous[key] !== next[key]);
}

export function mergeHoverPaint<Paint extends object>({ paint, hoverPaint }: { paint: Paint; hoverPaint?: Partial<Paint> }): Paint {
  const base = paint as PaintRecord;
  const hovered = Object.entries(hoverPaint ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => [
      key,
      base[key] === undefined ? value : ["case", ["boolean", ["feature-state", "hover"], false], value, base[key]],
    ]);
  return { ...paint, ...Object.fromEntries(hovered) };
}
