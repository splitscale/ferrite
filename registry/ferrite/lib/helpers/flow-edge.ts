import { getBezierPath, getSmoothStepPath, getStraightPath, type EdgeProps, type Position } from "@xyflow/react";
import { END_LABEL_DISTANCE_PX, END_LABEL_SHIFT_PX, POSITION_DIRECTION } from "@/registry/ferrite/lib/constants/flow";
import type { FlowPath } from "@/registry/ferrite/lib/types/flow";

type EdgePoints = Pick<
  EdgeProps,
  "sourceX" | "sourceY" | "targetX" | "targetY" | "sourcePosition" | "targetPosition"
>;

interface EdgeGeometry {
  readonly path: string;
  readonly labelX: number;
  readonly labelY: number;
}

const PATH_BUILDERS = {
  curve: getBezierPath,
  straight: getStraightPath,
  step: (points: EdgePoints) => getSmoothStepPath({ ...points, borderRadius: 0 }),
  smooth: getSmoothStepPath,
} satisfies Record<FlowPath, (points: EdgePoints) => readonly [string, number, number, ...number[]]>;

export function getEdgeGeometry({ path, points }: { path: FlowPath; points: EdgePoints }): EdgeGeometry {
  const [edgePath, labelX, labelY] = PATH_BUILDERS[path](points);
  return { path: edgePath, labelX, labelY };
}

interface EndPoint {
  readonly x: number;
  readonly y: number;
  readonly position: Position;
}

export function getEndLabelPoint({ x, y, position }: EndPoint): { x: number; y: number } {
  const [dx, dy] = POSITION_DIRECTION[position];
  return {
    x: x + dx * END_LABEL_DISTANCE_PX + Math.abs(dy) * END_LABEL_SHIFT_PX,
    y: y + dy * END_LABEL_DISTANCE_PX - Math.abs(dx) * END_LABEL_SHIFT_PX,
  };
}

const MARKER_ID_UNSAFE = /[^a-zA-Z0-9-]/g;

export function getMarkerId(base: string): string {
  return `flow-arrow-${base.replace(MARKER_ID_UNSAFE, "")}`;
}
