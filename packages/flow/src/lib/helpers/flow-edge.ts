import {
  getSmoothStepPath,
  getStraightPath,
  Position,
  type HandleType,
  type InternalNode,
  type XYPosition,
} from "@xyflow/react";
import {
  CENTER_RATIO,
  END_LABEL_DISTANCE_PX,
  END_LABEL_SHIFT_PX,
  MARKER_ID_UNSAFE,
  OPPOSITE_POSITION,
  POSITION_DIRECTION,
} from "@/lib/constants/flow";
import { getCurvePath } from "@/lib/helpers/flow-curve";
import type { FlowFloatingPoints, FlowLooseLook, FlowPath } from "@/lib/types/flow";

type EdgePoints = FlowFloatingPoints;

interface EdgeGeometry {
  readonly path: string;
  readonly labelX: number;
  readonly labelY: number;
}

const PATH_BUILDERS = {
  curve: getCurvePath,
  straight: getStraightPath,
  step: (points: EdgePoints) => getSmoothStepPath({ ...points, borderRadius: 0 }),
  smooth: getSmoothStepPath,
} satisfies Record<FlowPath, (points: EdgePoints) => readonly [string, number, number, ...number[]]>;

export function getEdgeGeometry({ path, points }: { path: FlowPath; points: EdgePoints }): EdgeGeometry {
  const [edgePath, labelX, labelY] = PATH_BUILDERS[path](points);
  return { path: edgePath, labelX, labelY };
}

interface EdgeEnd {
  readonly x: number;
  readonly y: number;
  readonly position: Position;
}

export function getEndLabelPoint({ x, y, position }: EdgeEnd): { x: number; y: number } {
  const [dx, dy] = POSITION_DIRECTION[position];
  return {
    x: x + dx * END_LABEL_DISTANCE_PX + Math.abs(dy) * END_LABEL_SHIFT_PX,
    y: y + dy * END_LABEL_DISTANCE_PX - Math.abs(dx) * END_LABEL_SHIFT_PX,
  };
}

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

function getNodeCenter(node: FloatingNode): XYPosition {
  return { x: node.x + node.width * CENTER_RATIO, y: node.y + node.height * CENTER_RATIO };
}

function getSidePoint({ node, position }: { node: FloatingNode; position: Position }): XYPosition {
  const [dx, dy] = POSITION_DIRECTION[position];
  return {
    x: node.x + node.width * (CENTER_RATIO + dx * CENTER_RATIO),
    y: node.y + node.height * (CENTER_RATIO + dy * CENTER_RATIO),
  };
}

function getFacingPosition({ source, target }: FloatingEdgeNodes): Position {
  const sourceCenter = getNodeCenter(source);
  const targetCenter = getNodeCenter(target);
  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;
  const vertical = Math.abs(dy) / Math.max(source.height, target.height) >= Math.abs(dx) / Math.max(source.width, target.width);
  if (vertical) return dy >= 0 ? Position.Bottom : Position.Top;
  return dx >= 0 ? Position.Right : Position.Left;
}

export function getFloatingEdgePoints(nodes: FloatingEdgeNodes): FlowFloatingPoints {
  const sourcePosition = getFacingPosition(nodes);
  const targetPosition = OPPOSITE_POSITION[sourcePosition];
  const sourcePoint = getSidePoint({ node: nodes.source, position: sourcePosition });
  const targetPoint = getSidePoint({ node: nodes.target, position: targetPosition });
  return {
    sourceX: sourcePoint.x,
    sourceY: sourcePoint.y,
    targetX: targetPoint.x,
    targetY: targetPoint.y,
    sourcePosition,
    targetPosition,
  };
}

export function getConnectionLinePoints({
  from,
  to,
  fromType,
}: {
  from: EdgeEnd;
  to: EdgeEnd;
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

export function getLooseLook({ loose, marker }: { loose: boolean; marker?: string }): FlowLooseLook | undefined {
  if (!loose) return undefined;
  return marker ? "arrow" : "dot";
}
