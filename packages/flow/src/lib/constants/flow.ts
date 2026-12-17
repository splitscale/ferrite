import { Position } from "@xyflow/react";
import { CircleCheck, CircleDashed, CircleX, TriangleAlert, type LucideIcon } from "lucide-react";
import type { FlowDirection, FlowSide, FlowStatus } from "@/lib/types/flow";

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

export const FLOW_PATHS = ["curve", "straight", "step", "smooth"] as const;
export const FLOW_LINES = ["solid", "dashed", "dotted"] as const;
export const FLOW_DIRECTIONS = ["none", "forward", "backward", "both"] as const;
export const FLOW_ANIMATIONS = ["none", "dash", "dot"] as const;

export const FLOW_EDGE_DEFAULTS = {
  path: "curve",
  line: "solid",
  direction: "none",
  intent: "none",
  animation: "none",
} as const;

export const DASH_CYCLE_PX = 12;
export const DASH_DURATION = "0.6s";
export const DOT_RADIUS_PX = 2.5;
export const DOT_DURATION_S = 2.4;
export const DOT_COUNT = 3;

export const FLOW_HANDLE_KIND_LABEL = { target: "Input", source: "Output" } as const;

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

export const HANDLE_METER_VIEW_BOX = "0 0 10 10";
export const HANDLE_METER_CENTER = 5;
export const HANDLE_METER_INSET = 0.5;
export const HANDLE_METER_SIZE = 9;
export const HANDLE_METER_RADIUS = 1.5;
export const HANDLE_METER_CIRCLE_RADIUS = 4.5;
export const HANDLE_METER_START_ANGLE = -90;
export const HANDLE_PLUS_STROKE_WIDTH = 3;
export const SINGLE_CONNECTION = 1;

export const NODE_CENTER_RATIO = 0.5;

export const FLOW_ANCHOR_TYPE = "flow-anchor";
export const RECONNECT_RADIUS_PX = 8;
export const GHOST_EDGE_PREFIX = "ghost-";
export const GHOST_EDGE_CLASS = "pointer-events-none opacity-50";
export const HISTORY_LIMIT = 50;
export const UNDO_KEY = "z";
export const REDO_KEY = "y";

export const KEEP_EDGE_ID = { shouldReplaceId: false } as const;
