import type { MapPosition } from "@splitscale/ferrite-map";

export function getBounds(positions: readonly MapPosition[]): [[number, number], [number, number]] {
  const longitudes = positions.map(({ longitude }) => longitude);
  const latitudes = positions.map(({ latitude }) => latitude);
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
}
