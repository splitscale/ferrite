import { MAP_COLOR_TOKENS } from "@/lib/constants/map";
import type { MapColors, MapTheme } from "@/lib/types/map";

const OPAQUE = 255;
const CSS_COLOR = /^(var|color-mix)\(/;

function isTheme(value: string | undefined): value is MapTheme {
  return value === "dark" || value === "light";
}

export function getDocumentTheme(): MapTheme | null {
  if (typeof document === "undefined") return null;
  const { classList, dataset } = document.documentElement;
  if (classList.contains("dark")) return "dark";
  if (classList.contains("light")) return "light";
  return isTheme(dataset.theme) ? dataset.theme : null;
}

export function getActiveTheme(): MapTheme {
  const documentTheme = getDocumentTheme();
  if (documentTheme) return documentTheme;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function toRgba(color: string): string {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!context) return color;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha = OPAQUE] = context.getImageData(0, 0, 1, 1).data;
  return `rgba(${red}, ${green}, ${blue}, ${alpha / OPAQUE})`;
}

export function resolveColor({ color, element }: { color: string; element: HTMLElement }): string {
  const probe = document.createElement("span");
  probe.style.color = color;
  element.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return toRgba(computed);
}

export function resolveColors(element: HTMLElement): MapColors {
  const entries = Object.entries(MAP_COLOR_TOKENS).map(([name, color]) => [name, resolveColor({ color, element })]);
  return Object.fromEntries(entries) as MapColors;
}

export function resolvePaint<Paint>({ paint, element }: { paint: Paint; element: HTMLElement }): Paint {
  if (typeof paint === "string") return (CSS_COLOR.test(paint) ? resolveColor({ color: paint, element }) : paint) as Paint;
  if (Array.isArray(paint)) return paint.map((item) => resolvePaint({ paint: item, element })) as Paint;
  if (paint === null || typeof paint !== "object") return paint;
  return Object.fromEntries(Object.entries(paint).map(([key, value]) => [key, resolvePaint({ paint: value, element })])) as Paint;
}
