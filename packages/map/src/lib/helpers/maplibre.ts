import { MAP_WORKER_URL } from "@/lib/constants/map";
import type { MapLibreModule } from "@/lib/types/map";

let library: Promise<MapLibreModule> | null = null;

async function importMapLibre(): Promise<MapLibreModule> {
  const module = await import("maplibre-gl");
  if (!module.getWorkerUrl()) module.setWorkerUrl(MAP_WORKER_URL.replace("{version}", module.getVersion()));
  return module;
}

export function loadMapLibre(): Promise<MapLibreModule> {
  library ??= importMapLibre().catch((error: unknown) => {
    library = null;
    throw error;
  });
  return library;
}

export async function setMapWorkerUrl(url: string): Promise<void> {
  const module = await import("maplibre-gl");
  module.setWorkerUrl(url);
}
