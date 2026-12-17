import { getBezierPath, getSmoothStepPath, getStraightPath, Position, type HandleType, type InternalNode } from "@xyflow/react";
import { END_LABEL_DISTANCE_PX, END_LABEL_SHIFT_PX, NODE_CENTER_RATIO, POSITION_DIRECTION } from "@/lib/constants/flow";
import type { FlowFloatingPoints, FlowPath } from "@/lib/types/flow";

type EdgePoints = FlowFloatingPoints;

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

interface FloatingNode {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export function getFloatingNode(node: InternalNode | undefined): FloatingNode | null {
  const { width, height } = node?.measured ?? {};
  if (!node || !width || !height) return null;
  return { ...node.internals.positionAbsolute, width, height };
}

interface FloatingEdgeNodes {
  readonly source: FloatingNode;
  readonly target: FloatingNode;
}

export function getFloatingEdgePoints({ source, target }: FloatingEdgeNodes): FlowFloatingPoints {
  const sourceCenterX = source.x + source.width * NODE_CENTER_RATIO;
  const sourceCenterY = source.y + source.height * NODE_CENTER_RATIO;
  const targetCenterX = target.x + target.width * NODE_CENTER_RATIO;
  const targetCenterY = target.y + target.height * NODE_CENTER_RATIO;
  const dx = targetCenterX - sourceCenterX;
  const dy = targetCenterY - sourceCenterY;
  const vertical = Math.abs(dy) / Math.max(source.height, target.height) >= Math.abs(dx) / Math.max(source.width, target.width);
  if (vertical) {
    const down = dy >= 0;
    return {
      sourceX: sourceCenterX,
      sourceY: down ? source.y + source.height : source.y,
      targetX: targetCenterX,
      targetY: down ? target.y : target.y + target.height,
      sourcePosition: down ? Position.Bottom : Position.Top,
      targetPosition: down ? Position.Top : Position.Bottom,
    };
  }
  const right = dx >= 0;
  return {
    sourceX: right ? source.x + source.width : source.x,
    sourceY: sourceCenterY,
    targetX: right ? target.x : target.x + target.width,
    targetY: targetCenterY,
    sourcePosition: right ? Position.Right : Position.Left,
    targetPosition: right ? Position.Left : Position.Right,
  };
}

interface LineEnd {
  readonly x: number;
  readonly y: number;
  readonly position: Position;
}

export function getConnectionLinePoints({
  from,
  to,
  fromType,
}: {
  from: LineEnd;
  to: LineEnd;
  fromType: HandleType;
}): FlowFloatingPoints {
  const [source, target] = fromType === "source" ? [from, to] : [to, from];
  return {
    sourceX: source.x,
    sourceY: source.y,
    sourcePosition: source.position,
    targetX: target.x,
    targetY: target.y,
    targetPosition: target.position,
  };
}
