import type { DragEvent } from "react";
import { FLOW_DRAG_TYPE } from "@/registry/ferrite/lib/constants/flow";

export function writeDragType(event: DragEvent, type: string): void {
  event.dataTransfer.setData(FLOW_DRAG_TYPE, type);
  event.dataTransfer.effectAllowed = "move";
}

export function readDragType(event: DragEvent): string | null {
  return event.dataTransfer.getData(FLOW_DRAG_TYPE) || null;
}

export function hasDragType(event: DragEvent): boolean {
  return event.dataTransfer.types.includes(FLOW_DRAG_TYPE);
}
