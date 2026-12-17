"use client";

import type { MapMouseEvent } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/hooks/use-map";
import { useMapLatest } from "@/hooks/use-map-latest";
import { POLYGON_MIN_POINTS } from "@/lib/constants/map";
import type { MapCoordinates } from "@/lib/types/map";

const TYPING_SELECTOR = "input, textarea, select, [contenteditable]";

function isTyping(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(TYPING_SELECTOR) !== null;
}

export type MapDrawHandlers = {
  onComplete: (ring: MapCoordinates[]) => void;
  onCancel?: () => void;
};

export function useMapDraw(handlers: MapDrawHandlers) {
  const { map } = useMap();
  const latest = useMapLatest(handlers);
  const drawn = useRef<MapCoordinates[]>([]);
  const [points, setPoints] = useState<MapCoordinates[]>([]);
  const [cursor, setCursor] = useState<MapCoordinates | null>(null);

  useEffect(() => {
    if (!map) return;
    const canvas = map.getCanvas();
    const hadDoubleClickZoom = map.doubleClickZoom.isEnabled();
    const update = (next: MapCoordinates[]) => {
      drawn.current = next;
      setPoints(next);
    };
    const complete = () => {
      if (drawn.current.length < POLYGON_MIN_POINTS) return;
      latest.current.onComplete(drawn.current);
      update([]);
      setCursor(null);
    };
    const onClick = ({ lngLat: { lng, lat } }: MapMouseEvent) => {
      const last = drawn.current.at(-1);
      if (last?.[0] !== lng || last[1] !== lat) update([...drawn.current, [lng, lat]]);
    };
    const onMouseMove = ({ lngLat: { lng, lat } }: MapMouseEvent) => {
      canvas.style.cursor = "crosshair";
      setCursor([lng, lat]);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const action = { Enter: complete, Backspace: () => update(drawn.current.slice(0, -1)), Escape: () => latest.current.onCancel?.() }[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };

    map.doubleClickZoom.disable();
    canvas.style.cursor = "crosshair";
    map.on("click", onClick);
    map.on("mousemove", onMouseMove);
    map.on("dblclick", complete);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      if (hadDoubleClickZoom) map.doubleClickZoom.enable();
      canvas.style.cursor = "";
      map.off("click", onClick);
      map.off("mousemove", onMouseMove);
      map.off("dblclick", complete);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [map, latest]);

  return { points, cursor };
}
