"use client";

import { useReactFlow, type XYPosition } from "@xyflow/react";
import { useCallback, type DragEvent } from "react";
import { hasDragType, readDragType } from "@/registry/ferrite/lib/helpers/flow-drag";

export type FlowDrop = {
  readonly type: string;
  readonly position: XYPosition;
};

export function useFlowDrop(onDropType: (drop: FlowDrop) => void) {
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event: DragEvent) => {
    if (!hasDragType(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      const type = readDragType(event);
      if (!type) return;
      event.preventDefault();
      onDropType({ type, position: screenToFlowPosition({ x: event.clientX, y: event.clientY }) });
    },
    [onDropType, screenToFlowPosition],
  );

  return { onDragOver, onDrop };
}
