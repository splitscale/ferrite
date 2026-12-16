import { Position } from "@xyflow/react";
import type { FlowSide } from "@/registry/ferrite/lib/types/flow";

export const SIDE_POSITION: Readonly<Record<FlowSide, Position>> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
};
