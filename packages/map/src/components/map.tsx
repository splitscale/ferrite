"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { MapOptions, ProjectionSpecification } from "maplibre-gl";
import { useEffect, useImperativeHandle, useMemo, useRef, type ReactNode, type Ref } from "react";
import { Spinner, cn } from "@splitscale/ferrite";
import { useMapInstance } from "@/hooks/use-map-instance";
import { useMapTheme } from "@/hooks/use-map-theme";
import { BLANK_GLOBE_STYLE, BLANK_STYLE, MAP_STYLES } from "@/lib/constants/map";
import { MAP_THEME_CLASS } from "@/lib/constants/map-styles";
import { MapContext, type MapContextValue } from "@/lib/contexts/map";
import { dimStyle } from "@/lib/helpers/map-dim";
import { resolveColors } from "@/lib/helpers/map-theme";
import type { MapColors, MapRef, MapStyleOption, MapTheme, MapViewport } from "@/lib/types/map";

export type MapProps = Omit<MapOptions, "container" | "style"> & {
  ref?: Ref<MapRef | null>;
  children?: ReactNode;
  className?: string;
  theme?: MapTheme;
  styles?: Partial<Record<MapTheme, MapStyleOption>>;
  blank?: boolean;
  projection?: ProjectionSpecification;
  viewport?: Partial<MapViewport>;
  onViewportChange?: (viewport: MapViewport) => void;
  loading?: boolean;
};

export function Map({
  ref,
  children,
  className,
  theme,
  styles,
  blank = false,
  projection,
  viewport,
  onViewportChange,
  loading = false,
  ...options
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const resolvedTheme = useMapTheme(theme);
  const isGlobe = projection?.type === "globe";
  const blankStyle = isGlobe ? BLANK_GLOBE_STYLE : BLANK_STYLE;
  const style = styles?.[resolvedTheme] ?? (blank ? blankStyle : MAP_STYLES[resolvedTheme]);
  const isDimmed = resolvedTheme === "dark" && !blank && !styles?.dark;
  const transformStyle = isDimmed ? dimStyle : undefined;
  const { map, mapLib, isLoaded } = useMapInstance({ containerRef, options, style, transformStyle, viewport, onViewportChange });

  useImperativeHandle<MapRef | null, MapRef | null>(ref, () => map, [map]);

  useEffect(() => {
    if (map && isLoaded && projection) map.setProjection(projection);
  }, [map, isLoaded, projection]);

  const context = useMemo<MapContextValue>(() => {
    const colors = map ? resolveColors(map.getContainer()) : ({} as MapColors);
    return { map, mapLib, isLoaded, isGlobe, resolvedTheme, colors };
  }, [map, mapLib, isLoaded, isGlobe, resolvedTheme]);

  return (
    <MapContext value={context}>
      <div ref={containerRef} data-slot="map" className={cn("relative size-full bg-surface", MAP_THEME_CLASS, className)}>
        {!isLoaded || loading ? (
          <div data-slot="map-loader" className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <Spinner aria-label="Loading map" />
          </div>
        ) : null}
        {map ? children : null}
      </div>
    </MapContext>
  );
}
