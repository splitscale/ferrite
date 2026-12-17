import { Position } from "@xyflow/react";
import { CircleCheck, CircleDashed, CircleX, TriangleAlert, type LucideIcon } from "lucide-react";
import type { FlowDirection, FlowSide, FlowStatus } from "@/registry/ferrite/lib/types/flow";

export const SIDE_POSITION: Readonly<Record<FlowSide, Position>> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
};

type StatusMeta = {
  readonly label: string;
  readonly intent: "none" | "primary" | "success" | "warning" | "danger";
  readonly icon: LucideIcon | null;
};

export const FLOW_STATUS: Readonly<Record<FlowStatus, StatusMeta>> = {
  idle: { label: "Idle", intent: "none", icon: CircleDashed },
  running: { label: "Running", intent: "primary", icon: null },
  success: { label: "Done", intent: "success", icon: CircleCheck },
  warning: { label: "Warning", intent: "warning", icon: TriangleAlert },
  error: { label: "Failed", intent: "danger", icon: CircleX },
};

export const END_LABEL_DISTANCE_PX = 16;
export const END_LABEL_SHIFT_PX = 10;

export const POSITION_DIRECTION: Readonly<Record<Position, readonly [number, number]>> = {
  [Position.Top]: [0, -1],
  [Position.Right]: [1, 0],
  [Position.Bottom]: [0, 1],
  [Position.Left]: [-1, 0],
};

export const FLOW_DRAG_TYPE = "application/x-ferrite-flow";

export const ARROW_SIZE_PX = 8;
export const ARROW_VIEW_BOX = "0 0 10 10";
export const ARROW_PATH = "M 0 0 L 10 5 L 0 10 z";
export const ARROW_TIP = { x: 10, y: 5 } as const;

export const DIRECTION_MARKERS: Readonly<Record<FlowDirection, { readonly start: boolean; readonly end: boolean }>> = {
  none: { start: false, end: false },
  forward: { start: false, end: true },
  backward: { start: true, end: false },
  both: { start: true, end: true },
};
