import {
  getStraightPath,
  Position,
  type HandleBounds,
  type HandleType,
  type InternalNode,
  type XYPosition,
} from "@xyflow/react";
import {
  CENTER_RATIO,
  END_LABEL_DISTANCE_PX,
  END_LABEL_SHIFT_PX,
  FLOW_ANCHOR_TYPE,
  MARKER_ID_UNSAFE,
  OPPOSITE_POSITION,
  POSITION_DIRECTION,
} from "@/lib/constants/flow";
import { getCurveLabelPoint, getRoute, getRouteLabelPoint, toCurvedPath, toRoundedPath } from "@/lib/helpers/flow-route";
import type { FlowArrows, FlowFloatingPoints, FlowPath, FlowRect, FlowRouteEnd } from "@/lib/types/flow";

interface EdgeGeometry {
  readonly path: string;
  readonly labelX: number;
  readonly labelY: number;
}

interface EdgeEnds {
  readonly source: FlowRouteEnd;
  readonly target: FlowRouteEnd;
}

function toRoutePath({ path, route, arrows }: { path: FlowPath; route: readonly XYPosition[]; arrows: FlowArrows }): string {
  if (path === "curve") return toCurvedPath({ route, arrows });
  return path === "step" ? toRoundedPath({ route, radius: 0 }) : toRoundedPath({ route });
}

export function getRouteEnd({ point, side, node }: { point: XYPosition; side: Position; node: InternalNode | null | undefined }): FlowRouteEnd {
  const rect = getFloatingNode(node ?? undefined);
  if (!node || !rect || node.type === FLOW_ANCHOR_TYPE) return { point, rect: { ...point, width: 0, height: 0 }, side: null };
  return { point, rect, side };
}

export function getEdgeGeometry({ path, arrows, source, target }: EdgeEnds & { path: FlowPath; arrows: FlowArrows }): EdgeGeometry {
  if (path === "straight") {
    const [line, labelX, labelY] = getStraightPath({
      sourceX: source.point.x,
      sourceY: source.point.y,
      targetX: target.point.x,
      targetY: target.point.y,
    });
    return { path: line, labelX, labelY };
  }
  const route = getRoute({ source, target, arrows });
  const label = path === "curve" ? getCurveLabelPoint(route) : getRouteLabelPoint(route);
  return { path: toRoutePath({ path, route, arrows }), labelX: label.x, labelY: label.y };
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

export function getFloatingNode(node: InternalNode | undefined): FlowRect | null {
  const { width, height } = node?.measured ?? {};
  if (!node || !width || !height) return null;
  return { ...node.internals.positionAbsolute, width, height };
}

interface FloatingEdgeNodes {
  readonly source: FlowRect;
  readonly target: FlowRect;
}

function getNodeCenter(node: FlowRect): XYPosition {
  return { x: node.x + node.width * CENTER_RATIO, y: node.y + node.height * CENTER_RATIO };
}

function getSidePoint({ node, position }: { node: FlowRect; position: Position }): XYPosition {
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

function getHandleRect({ node, handle }: { node: InternalNode; handle: FlowRect }): FlowRect {
  const { x, y } = node.internals.positionAbsolute;
  return { x: x + handle.x, y: y + handle.y, width: handle.width, height: handle.height };
}

export function getAttachPoint({
  node,
  handle,
  facing,
}: {
  node: InternalNode;
  handle: Pick<HandleBounds, "id" | "type">;
  facing: XYPosition;
}): EdgeEnd | null {
  const rect = getFloatingNode(node);
  const bounds = node.internals.handleBounds?.[handle.type]?.find(({ id }) => (id ?? null) === (handle.id ?? null));
  if (!rect || !bounds) return null;
  if (bounds.width < rect.width * CENTER_RATIO) {
    return { ...getSidePoint({ node: getHandleRect({ node, handle: bounds }), position: bounds.position }), position: bounds.position };
  }
  const { targetX, targetY, targetPosition } = getFloatingEdgePoints({ source: { ...facing, width: 0, height: 0 }, target: rect });
  return { x: targetX, y: targetY, position: targetPosition };
}
