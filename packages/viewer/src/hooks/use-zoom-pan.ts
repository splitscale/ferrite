"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { useElementSize } from "@/hooks/use-element-size";
import { ZOOM } from "@/lib/constants/viewer";
import { IDENTITY_ZOOM, fitZoom, rotate, zoomAt } from "@/lib/helpers/zoom";
import type { Size, ZoomState } from "@/lib/types/viewer";

export function useZoomPan({ frameRef, content }: { frameRef: RefObject<HTMLDivElement | null>; content: Size | null }) {
  const frame = useElementSize(frameRef);
  const [state, setState] = useState<ZoomState>(IDENTITY_ZOOM);
  const [isFitted, setIsFitted] = useState(true);
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const hasFrame = frame.width > 0 && frame.height > 0;
    if (content && isFitted && hasFrame) setState((current) => fitZoom({ content, frame, rotation: current.rotation }));
  }, [content, frame, isFitted]);

  const center = { x: frame.width / 2, y: frame.height / 2 };
  const zoomBy = useCallback(
    (factor: number) => {
      setIsFitted(false);
      setState((current) => zoomAt({ state: current, factor, point: { x: frame.width / 2, y: frame.height / 2 } }));
    },
    [frame.width, frame.height],
  );
  const fit = useCallback(() => setIsFitted(true), []);
  const actualSize = useCallback(() => {
    setIsFitted(false);
    setState((current) => zoomAt({ state: current, factor: 1 / current.scale, point: { x: frame.width / 2, y: frame.height / 2 } }));
  }, [frame.width, frame.height]);
  const rotateRight = useCallback(() => {
    setIsFitted(true);
    setState((current) => ({ ...current, rotation: rotate(current.rotation) }));
  }, []);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const box = element.getBoundingClientRect();
      setIsFitted(false);
      setState((current) =>
        zoomAt({ state: current, factor: Math.exp(-event.deltaY * ZOOM.wheelStep), point: { x: event.clientX - box.left, y: event.clientY - box.top } }),
      );
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [frameRef]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    drag.current = { x: event.clientX, y: event.clientY };
    setIsFitted(false);
    setState((current) => ({ ...current, x: current.x + event.clientX - start.x, y: current.y + event.clientY - start.y }));
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  return {
    state,
    center,
    zoomIn: () => zoomBy(ZOOM.step),
    zoomOut: () => zoomBy(1 / ZOOM.step),
    fit,
    actualSize,
    rotateRight,
    isDragging: drag.current !== null,
    isReady: frame.width > 0 && frame.height > 0,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
