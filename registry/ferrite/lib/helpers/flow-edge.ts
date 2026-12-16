import { getBezierPath, getSmoothStepPath, getStraightPath, type EdgeProps } from "@xyflow/react";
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
