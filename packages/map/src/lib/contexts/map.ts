import type * as MapLibreGL from "maplibre-gl";
import { createContext } from "react";
import type { MapColors, MapCoordinates, MapLibreModule, MapTheme, RouteAnchor, RouteLineStyle } from "@/lib/types/map";

export type MapContextValue = {
  map: MapLibreGL.Map | null;
  mapLib: MapLibreModule | null;
  isLoaded: boolean;
  isGlobe: boolean;
  resolvedTheme: MapTheme;
  colors: MapColors;
};

export type MarkerContextValue = {
  marker: MapLibreGL.Marker;
};

export type RouteContextValue = {
  id: string;
  ready: boolean;
  traveled: MapCoordinates[];
  line: RouteLineStyle;
  beforeId: string | undefined;
  pointAt: (at: RouteAnchor) => MapCoordinates | null;
  registerLayer: (layerId: string) => () => void;
};

export const MapContext = createContext<MapContextValue | null>(null);

export const MarkerContext = createContext<MarkerContextValue | null>(null);

export const RouteContext = createContext<RouteContextValue | null>(null);
