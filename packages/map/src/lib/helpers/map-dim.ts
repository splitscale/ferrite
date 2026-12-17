import type { LayerSpecification, StyleSpecification } from "maplibre-gl";
import { DIM_STYLE } from "@/lib/constants/map";

type Paint = Record<string, unknown>;

const CHANNEL_MAX = 255;
const HUE_SECTORS = 6;
const COLOR_KEY = /-color$/;
const TEXT_KEY = /^text-color$|^icon-color$/;
const HALO_KEY = /-halo-color$/;

function readRgba(color: string, context: CanvasRenderingContext2D): [number, number, number, number] {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = CHANNEL_MAX] = context.getImageData(0, 0, 1, 1).data;
  return [red / CHANNEL_MAX, green / CHANNEL_MAX, blue / CHANNEL_MAX, alpha / CHANNEL_MAX];
}

function toHsl([red, green, blue]: readonly number[]): [number, number, number] {
  const max = Math.max(red ?? 0, green ?? 0, blue ?? 0);
  const min = Math.min(red ?? 0, green ?? 0, blue ?? 0);
  const lightness = (max + min) / 2;
  const range = max - min;
  if (range === 0) return [0, 0, lightness];
  const saturation = range / (1 - Math.abs(2 * lightness - 1));
  const sector =
    max === red ? ((green ?? 0) - (blue ?? 0)) / range : max === green ? ((blue ?? 0) - (red ?? 0)) / range + 2 : ((red ?? 0) - (green ?? 0)) / range + 4;
  return [(((sector % HUE_SECTORS) + HUE_SECTORS) % HUE_SECTORS) / HUE_SECTORS, saturation, lightness];
}

function getLightness({ key, lightness }: { key: string; lightness: number }): number {
  if (TEXT_KEY.test(key)) return DIM_STYLE.textLightness - lightness * DIM_STYLE.textContrast;
  if (HALO_KEY.test(key)) return DIM_STYLE.haloLightness;
  const share = Math.max(0, (lightness - DIM_STYLE.sourceFloor) / (1 - DIM_STYLE.sourceFloor));
  return DIM_STYLE.floor + (DIM_STYLE.ceiling - DIM_STYLE.floor) * share ** DIM_STYLE.curve;
}

function dimColor({ key, color, context }: { key: string; color: string; context: CanvasRenderingContext2D }): string {
  const rgba = readRgba(color, context);
  const [hue, saturation, lightness] = toHsl(rgba);
  const next = Math.min(1, Math.max(0, getLightness({ key, lightness })));
  const percent = (value: number) => `${Math.round(value * 100)}%`;
  return `hsla(${Math.round(hue * 360)}, ${percent(saturation * DIM_STYLE.saturation)}, ${percent(next)}, ${rgba[3]})`;
}

function dimValue({ key, value, context }: { key: string; value: unknown; context: CanvasRenderingContext2D }): unknown {
  if (typeof value === "string") return CSS.supports("color", value) ? dimColor({ key, color: value, context }) : value;
  if (Array.isArray(value)) return value.map((item) => dimValue({ key, value: item, context }));
  return value;
}

function dimLayer({ layer, context }: { layer: LayerSpecification; context: CanvasRenderingContext2D }): LayerSpecification {
  if (!("paint" in layer) || !layer.paint) return layer;
  const paint = Object.fromEntries(
    Object.entries(layer.paint as Paint).map(([key, value]) => [key, COLOR_KEY.test(key) ? dimValue({ key, value, context }) : value]),
  );
  return { ...layer, paint } as LayerSpecification;
}

export function dimStyle(_previous: StyleSpecification | undefined, next: StyleSpecification): StyleSpecification {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!context) return next;
  return { ...next, layers: next.layers.map((layer) => dimLayer({ layer, context })) };
}
