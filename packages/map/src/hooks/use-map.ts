"use client";

import { use } from "react";
import { MapContext, MarkerContext, RouteContext, type MarkerContextValue, type RouteContextValue } from "@/lib/contexts/map";
import type { MapLibreModule } from "@/lib/types/map";

export function useMap() {
  const context = use(MapContext);
  if (!context) throw new Error("useMap must be used inside Map");
  return context;
}

export function useMapLibrary(): MapLibreModule {
  const { mapLib } = useMap();
  if (!mapLib) throw new Error("useMapLibrary must be used inside a loaded Map");
  return mapLib;
}

export function useMapMarker(): MarkerContextValue {
  const context = use(MarkerContext);
  if (!context) throw new Error("Marker parts must be used inside MapMarker");
  return context;
}

export function useMapRoute(): RouteContextValue {
  const context = use(RouteContext);
  if (!context) throw new Error("Route parts must be used inside MapRoute");
  return context;
}
