"use client";

import type { Map as MapLibreMap, MapOptions } from "maplibre-gl";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useMapLatest } from "@/hooks/use-map-latest";
import { loadMapLibre } from "@/lib/helpers/maplibre";
import { getViewport, isSameStyle, mergeViewport } from "@/lib/helpers/map-view";
import type { MapLibreModule, MapStyleOption, MapViewport } from "@/lib/types/map";

type MapState = { map: MapLibreMap; mapLib: MapLibreModule };

export function useMapInstance({
  containerRef,
  options,
  style,
  viewport,
  onViewportChange,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  options: Omit<MapOptions, "container" | "style">;
  style: MapStyleOption;
  viewport?: Partial<MapViewport>;
  onViewportChange?: (viewport: MapViewport) => void;
}) {
  const [state, setState] = useState<MapState | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadedStyle, setLoadedStyle] = useState<MapStyleOption | null>(null);
  const [requestedStyle, setRequestedStyle] = useState<MapStyleOption>(style);
  const isSyncing = useRef(false);
  const latest = useMapLatest({ options, style, viewport, onViewportChange });
  const map = state?.map ?? null;

  useEffect(() => {
    let isCancelled = false;
    let created: MapLibreMap | undefined;

    const create = async () => {
      const mapLib = await loadMapLibre();
      const container = containerRef.current;
      if (isCancelled || !container) return;
      const { options: initialOptions, style: initialStyle, viewport: initialViewport } = latest.current;
      const instance = new mapLib.Map({
        container,
        style: initialStyle,
        renderWorldCopies: false,
        attributionControl: { compact: true },
        ...initialOptions,
        ...initialViewport,
      });
      created = instance;
      setRequestedStyle(initialStyle);
      instance.once("style.load", () => setLoadedStyle(initialStyle));
      instance.on("load", () => setIsLoaded(true));
      instance.on("move", () => {
        if (!isSyncing.current) latest.current.onViewportChange?.(getViewport(instance));
      });
      setState({ map: instance, mapLib });
    };

    create().catch((error: unknown) => {
      if (isCancelled) return;
      setState(() => {
        throw error;
      });
    });

    return () => {
      isCancelled = true;
      setIsLoaded(false);
      setLoadedStyle(null);
      setState(null);
      created?.remove();
    };
  }, [containerRef, latest]);

  useEffect(() => {
    if (!map || !viewport || map.isMoving()) return;
    const next = mergeViewport({ current: getViewport(map), next: viewport });
    if (!next) return;
    isSyncing.current = true;
    map.jumpTo(next);
    isSyncing.current = false;
  }, [map, viewport]);

  useEffect(() => {
    if (!map || isSameStyle({ current: requestedStyle, next: style })) return;
    setLoadedStyle(null);
    setRequestedStyle(style);
  }, [map, requestedStyle, style]);

  useEffect(() => {
    if (!map || !isLoaded || loadedStyle !== null) return;
    const onStyleLoad = () => setLoadedStyle(requestedStyle);
    map.once("style.load", onStyleLoad);
    map.setStyle(requestedStyle, { diff: false });
    return () => {
      map.off("style.load", onStyleLoad);
    };
  }, [map, isLoaded, loadedStyle, requestedStyle]);

  return { map, mapLib: state?.mapLib ?? null, isLoaded: isLoaded && loadedStyle !== null };
}
