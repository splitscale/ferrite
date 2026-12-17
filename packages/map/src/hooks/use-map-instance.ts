"use client";

import type { Map as MapLibreMap, MapOptions, TransformStyleFunction } from "maplibre-gl";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useMapLatest } from "@/hooks/use-map-latest";
import { loadMapLibre } from "@/lib/helpers/maplibre";
import { getViewport, isSameStyle, mergeViewport } from "@/lib/helpers/map-view";
import type { MapLibreModule, MapStyleOption, MapViewport } from "@/lib/types/map";

type MapState = { map: MapLibreMap; mapLib: MapLibreModule };

type RequestedStyle = { style: MapStyleOption; transformStyle: TransformStyleFunction | undefined };

export function useMapInstance({
  containerRef,
  options,
  style,
  transformStyle,
  viewport,
  onViewportChange,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  options: Omit<MapOptions, "container" | "style">;
  style: MapStyleOption;
  transformStyle?: TransformStyleFunction;
  viewport?: Partial<MapViewport>;
  onViewportChange?: (viewport: MapViewport) => void;
}) {
  const [state, setState] = useState<MapState | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadedStyle, setLoadedStyle] = useState<RequestedStyle | null>(null);
  const [requestedStyle, setRequestedStyle] = useState<RequestedStyle>({ style, transformStyle });
  const isSyncing = useRef(false);
  const latest = useMapLatest({ options, style, transformStyle, viewport, onViewportChange });
  const map = state?.map ?? null;

  useEffect(() => {
    let isCancelled = false;
    let created: MapLibreMap | undefined;

    const create = async () => {
      const mapLib = await loadMapLibre();
      const container = containerRef.current;
      if (isCancelled || !container) return;
      const { options: initialOptions, style: initialStyle, transformStyle: initialTransform, viewport: initialViewport } = latest.current;
      const initial = { style: initialStyle, transformStyle: initialTransform };
      const instance = new mapLib.Map({
        container,
        style: initialStyle,
        transformStyle: initialTransform,
        renderWorldCopies: false,
        attributionControl: { compact: true },
        ...initialOptions,
        ...initialViewport,
      });
      created = instance;
      setRequestedStyle(initial);
      instance.once("style.load", () => setLoadedStyle(initial));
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
    const isSame = requestedStyle.transformStyle === transformStyle && isSameStyle({ current: requestedStyle.style, next: style });
    if (!map || isSame) return;
    setLoadedStyle(null);
    setRequestedStyle({ style, transformStyle });
  }, [map, requestedStyle, style, transformStyle]);

  useEffect(() => {
    if (!map || !isLoaded || loadedStyle !== null) return;
    const onStyleLoad = () => setLoadedStyle(requestedStyle);
    map.once("style.load", onStyleLoad);
    map.setStyle(requestedStyle.style, { diff: false, transformStyle: requestedStyle.transformStyle });
    return () => {
      map.off("style.load", onStyleLoad);
    };
  }, [map, isLoaded, loadedStyle, requestedStyle]);

  return { map, mapLib: state?.mapLib ?? null, isLoaded: isLoaded && loadedStyle !== null };
}
