import { Position } from "@xyflow/react";
import type { Intent } from "@splitscale/ferrite";
import { CircleCheck, CircleDashed, CircleX, TriangleAlert, type LucideIcon } from "lucide-react";
import type { FlowDirection, FlowSide, FlowStatus } from "@/lib/types/flow";

export const CENTER_RATIO = 0.5;

export const SIDE_POSITION: Readonly<Record<FlowSide, Position>> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
};

type StatusMeta = {
  readonly label: string;
  readonly intent: Intent;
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

export const OPPOSITE_POSITION: Readonly<Record<Position, Position>> = {
  [Position.Top]: Position.Bottom,
  [Position.Right]: Position.Left,
  [Position.Bottom]: Position.Top,
  [Position.Left]: Position.Right,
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

const VIEW_BOX_SIZE = 10;

export const UNIT_VIEW_BOX = `0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`;

export const ARROW_SIZE_PX = 8;
export const ARROW_TIP = { x: VIEW_BOX_SIZE, y: VIEW_BOX_SIZE * CENTER_RATIO } as const;
export const ARROW_PATH = `M 0 0 L ${ARROW_TIP.x} ${ARROW_TIP.y} L 0 ${VIEW_BOX_SIZE} z`;
export const NO_INTERACTION_WIDTH = 0;

export const DIRECTION_MARKERS: Readonly<Record<FlowDirection, { readonly start: boolean; readonly end: boolean }>> = {
  none: { start: false, end: false },
  forward: { start: false, end: true },
  backward: { start: true, end: false },
  both: { start: true, end: true },
};

export const HANDLE_METER_CENTER = VIEW_BOX_SIZE * CENTER_RATIO;
export const HANDLE_METER_INSET = 0.5;
export const HANDLE_METER_SIZE = VIEW_BOX_SIZE - 2 * HANDLE_METER_INSET;
export const HANDLE_METER_RADIUS = 1.5;
export const HANDLE_METER_CIRCLE_RADIUS = HANDLE_METER_SIZE * CENTER_RATIO;
export const HANDLE_METER_START_ANGLE = -90;
export const HANDLE_PLUS_STROKE_WIDTH = 3;
export const SINGLE_CONNECTION = 1;

export const FLOW_ANCHOR_TYPE = "flow-anchor";
export const ANCHOR_HANDLES = [
  { type: "target", position: Position.Left },
  { type: "source", position: Position.Right },
] as const;
export const RECONNECT_RADIUS_PX = 10;
export const LOOSE_DOT_RADIUS_PX = 5;
export const LOOSE_DOT_TIP_X = { dot: LOOSE_DOT_RADIUS_PX, arrow: 2 * LOOSE_DOT_RADIUS_PX + ARROW_SIZE_PX } as const;
export const GHOST_EDGE_PREFIX = "ghost-";
export const PARKED_EDGE_PREFIX = "parked-";
export const GHOST_EDGE_CLASS = "pointer-events-none opacity-50";
export const HISTORY_LIMIT = 50;
export const UNDO_KEY = "z";
export const REDO_KEY = "y";

export const EDITABLE_TAGS: readonly string[] = ["INPUT", "TEXTAREA", "SELECT"];

export const PRIMARY_BUTTON = 0;
export const PRIMARY_BUTTONS = 1;
export const EDGE_UPDATER_TARGET_SELECTOR = ".react-flow__edgeupdater-target";

export const MARKER_ID_UNSAFE = /[^a-zA-Z0-9-]/g;

export const GRID_GAP_PX = 16;
export const SNAP_GRID: [number, number] = [GRID_GAP_PX * CENTER_RATIO, GRID_GAP_PX * CENTER_RATIO];
export const GRID_DOT_SIZE_PX = 1;
export const ZOOM_DURATION_MS = 150;

export const KEEP_EDGE_ID = { shouldReplaceId: false } as const;

export const CURVE_RADIUS_PX = 64;
export const CURVE_STUB_PX = ARROW_SIZE_PX + LOOSE_DOT_RADIUS_PX;
export const CURVE_SCAN_RATIO = 1 / 16;
export const CURVE_SEARCH_STEPS = 8;
