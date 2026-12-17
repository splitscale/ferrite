/*
 * Copyright (c) 2006-2015, JGraph Holdings Ltd
 * Copyright (c) 2006-2015, draw.io AG
 * Licensed under the Apache License, Version 2.0.
 * Modified by Splitscale: ported OrthConnector and paintCurvedLine from draw.io to TypeScript. See THIRD_PARTY_NOTICES.md.
 */
import { Position, type XYPosition } from "@xyflow/react";
import { ARROW_SIZE_PX } from "@/lib/constants/flow";
import {
  CORNER_RADIUS_PX,
  ROUTE_ARROW_BUFFER_PX,
  ROUTE_BOTTOM,
  ROUTE_BUFFER_PX,
  ROUTE_CENTER_MASK,
  ROUTE_DIRECTION_MASK,
  ROUTE_LEFT,
  ROUTE_MIN_SCALE,
  ROUTE_PATTERN_INDEX,
  ROUTE_PATTERNS,
  ROUTE_RIGHT,
  ROUTE_SIDE_MASK,
  ROUTE_SIDE_SHIFT,
  ROUTE_SOURCE_MASK,
  ROUTE_TARGET_MASK,
  ROUTE_TOP,
  ROUTE_VECTORS,
} from "@/lib/constants/flow-route";
import type { FlowArrows, FlowRect, FlowRouteEnd } from "@/lib/types/flow";

type Direction = typeof ROUTE_LEFT | typeof ROUTE_TOP | typeof ROUTE_RIGHT | typeof ROUTE_BOTTOM;

const DIRECTION: Readonly<Record<Position, Direction>> = {
  [Position.Left]: ROUTE_LEFT,
  [Position.Top]: ROUTE_TOP,
  [Position.Right]: ROUTE_RIGHT,
  [Position.Bottom]: ROUTE_BOTTOM,
};

interface Ends {
  readonly source: FlowRouteEnd;
  readonly target: FlowRouteEnd;
}

interface Gaps {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

function toIndex(direction: number): number {
  return Math.log2(direction) + 1;
}

function wrapIndex(index: number): number {
  return ((index + 3) % 4) + 1;
}

function getGaps({ source, target }: { source: FlowRect; target: FlowRect }): Gaps {
  return {
    left: source.x - (target.x + target.width),
    top: source.y - (target.y + target.height),
    right: target.x - (source.x + source.width),
    bottom: target.y - (source.y + source.height),
  };
}

function getQuadrant({ source, target }: { source: FlowRect; target: FlowRect }): number {
  const dx = source.x + source.width / 2 - (target.x + target.width / 2);
  const dy = source.y + source.height / 2 - (target.y + target.height / 2);
  if (dx < 0) return dy < 0 ? 2 : 1;
  if (dy > 0) return 0;
  return dx === 0 ? 2 : 3;
}

function getPreferredDirections(gaps: Gaps): readonly [Direction, Direction] {
  const horizontal = Math.max(gaps.left, gaps.right);
  const vertical = Math.max(gaps.top, gaps.bottom);
  const [sourceX, targetX] = gaps.left >= gaps.right ? ([ROUTE_LEFT, ROUTE_RIGHT] as const) : ([ROUTE_RIGHT, ROUTE_LEFT] as const);
  const [sourceY, targetY] = gaps.top >= gaps.bottom ? ([ROUTE_TOP, ROUTE_BOTTOM] as const) : ([ROUTE_BOTTOM, ROUTE_TOP] as const);
  if (horizontal > 0 && vertical > 0) return [sourceX, targetY];
  if (horizontal > 0) return [sourceX, targetX];
  return [sourceY, targetY];
}

function getLimit({ end, side, buffer }: { end: FlowRouteEnd; side: number; buffer: number }): number {
  const { x, y, width, height } = end.rect;
  if (side === ROUTE_LEFT) return x - buffer;
  if (side === ROUTE_TOP) return y - buffer;
  if (side === ROUTE_RIGHT) return x + width + buffer;
  return y + height + buffer;
}

function rotateSide({ code, quadrant }: { code: number; quadrant: number }): number {
  const side = ((code & ROUTE_SIDE_MASK) >> ROUTE_SIDE_SHIFT) << quadrant;
  return side > ROUTE_DIRECTION_MASK ? side >> 4 : side;
}

function isBetween({ before, point, after }: { before: XYPosition; point: XYPosition; after: XYPosition }): boolean {
  const cross = (point.x - before.x) * (after.y - point.y) - (point.y - before.y) * (after.x - point.x);
  const along = (point.x - before.x) * (after.x - point.x) + (point.y - before.y) * (after.y - point.y);
  return cross === 0 && along >= 0;
}

function dropStraightPoints(points: readonly XYPosition[]): XYPosition[] {
  return points.reduce<XYPosition[]>((kept, point) => {
    while (kept.length > 1 && isBetween({ before: kept[kept.length - 2]!, point: kept[kept.length - 1]!, after: point })) kept.pop();
    const last = kept[kept.length - 1];
    if (!last || last.x !== point.x || last.y !== point.y) kept.push(point);
    return kept;
  }, []);
}

function getBuffers({ distance, gaps, arrows }: { distance: number; gaps: Gaps; arrows: FlowArrows }): readonly [number, number] {
  const source = arrows.start ? ROUTE_ARROW_BUFFER_PX : ROUTE_BUFFER_PX;
  const target = arrows.end ? ROUTE_ARROW_BUFFER_PX : ROUTE_BUFFER_PX;
  const total = source + target;
  const open = [gaps.left, gaps.top, gaps.right, gaps.bottom].filter((gap) => gap > 0);
  const fit = Math.max(Math.min(...open) / total, ROUTE_MIN_SCALE);
  const scale = Math.min(1, fit, distance / total);
  return [Math.floor(source * scale), Math.floor(target * scale)];
}

export function getRoute({ source, target, arrows }: Ends & { arrows: FlowArrows }): XYPosition[] {
  const distance = Math.hypot(target.point.x - source.point.x, target.point.y - source.point.y);
  const rects = { source: source.rect, target: target.rect };
  const gaps = getGaps(rects);
  const [sourceBuffer, targetBuffer] = getBuffers({ distance, gaps, arrows });
  const quadrant = getQuadrant(rects);
  const [preferredSource, preferredTarget] = getPreferredDirections(gaps);
  const sourceDirection = source.side ? DIRECTION[source.side] : preferredSource;
  const targetDirection = target.side ? DIRECTION[target.side] : preferredTarget;
  const sourceIndex = wrapIndex(toIndex(sourceDirection) - quadrant);
  const targetIndex = wrapIndex(toIndex(targetDirection) - quadrant);
  const pattern = ROUTE_PATTERNS[sourceIndex - 1]![targetIndex - 1]!;
  const separations = [gaps.left, gaps.top, gaps.right, gaps.bottom].map((gap) => Math.max(gap - sourceBuffer - targetBuffer, 0));

  const isHorizontal = (direction: number) => direction === ROUTE_LEFT || direction === ROUTE_RIGHT;
  const firstLimit = getLimit({ end: source, side: sourceDirection, buffer: sourceBuffer });
  const firstAxis = isHorizontal(sourceDirection) ? 0 : 1;
  const points: [number, number][] = [firstAxis === 0 ? [firstLimit, source.point.y] : [source.point.x, firstLimit]];
  let lastAxis = firstAxis;

  for (const code of pattern) {
    const index = wrapIndex(ROUTE_PATTERN_INDEX[code & ROUTE_DIRECTION_MASK]! + quadrant);
    const vector = ROUTE_VECTORS[index - 1]!;
    const axis = index % 2 === 1 ? 0 : 1;
    if (axis !== lastAxis) points.push([...points[points.length - 1]!]);
    const point = points[points.length - 1]!;
    const isSource = (code & ROUTE_SOURCE_MASK) > 0;
    const isTarget = (code & ROUTE_TARGET_MASK) > 0;
    const isCenter = (code & ROUTE_CENTER_MASK) > 0;
    if (isSource || isTarget) {
      const end = isSource ? source : target;
      const center = axis === 0 ? end.point.x : end.point.y;
      const limit = isCenter ? center : getLimit({ end, side: rotateSide({ code, quadrant }), buffer: isSource ? sourceBuffer : targetBuffer });
      if ((limit - point[axis]) * vector[axis] > 0) point[axis] = limit;
    } else if (isCenter) {
      point[axis] += (vector[axis] * separations[index - 1]!) / 2;
    }
    const previous = points[points.length - 2];
    if (previous && previous[axis] === point[axis]) points.pop();
    else lastAxis = axis;
  }

  const turnsOnce = isHorizontal(targetDirection) !== isHorizontal(sourceDirection);
  if (turnsOnce !== (points.length % 2 === 1)) points.pop();
  return dropStraightPoints([source.point, ...points.map(([x, y]) => ({ x, y })), target.point]);
}

function moveToward({ from, to, distance }: { from: XYPosition; to: XYPosition; distance: number }): XYPosition {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const ratio = Math.min(1, distance / length);
  return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
}

function getMiddle({ from, to }: { from: XYPosition; to: XYPosition }): XYPosition {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}

export function getRouteLabelPoint(route: readonly XYPosition[]): XYPosition {
  const segments = route.slice(1).map((to, index) => ({ from: route[index]!, to }));
  const longest = (items: typeof segments) =>
    items.reduce((best, item) =>
      Math.hypot(item.to.x - item.from.x, item.to.y - item.from.y) > Math.hypot(best.to.x - best.from.x, best.to.y - best.from.y) ? item : best,
    );
  const inner = segments.slice(1, -1);
  if (segments.length === 0) return route[0]!;
  return getMiddle(longest(inner.length > 0 ? inner : segments));
}

export function getCurveLabelPoint(route: readonly XYPosition[]): XYPosition {
  const [from, corner, to, ...others] = route;
  if (!from || !corner || !to || others.length > 0) return getRouteLabelPoint(route);
  return getMiddle({ from: getMiddle({ from, to: corner }), to: getMiddle({ from: corner, to }) });
}

export function toRoundedPath({ route, radius = CORNER_RADIUS_PX }: { route: readonly XYPosition[]; radius?: number }): string {
  return route
    .map((point, index) => {
      const before = route[index - 1];
      const after = route[index + 1];
      if (!before) return `M ${point.x} ${point.y}`;
      if (!after || radius === 0) return `L ${point.x} ${point.y}`;
      const half = (from: XYPosition) => Math.min(radius, Math.hypot(from.x - point.x, from.y - point.y) / 2);
      const enter = moveToward({ from: point, to: before, distance: half(before) });
      const leave = moveToward({ from: point, to: after, distance: half(after) });
      return `L ${enter.x} ${enter.y} Q ${point.x} ${point.y} ${leave.x} ${leave.y}`;
    })
    .join(" ");
}

export function toCurvedPath({ route, arrows }: { route: readonly XYPosition[]; arrows: FlowArrows }): string {
  const first = route[0]!;
  const last = route[route.length - 1]!;
  if (route.length < 3) return toRoundedPath({ route, radius: 0 });
  const start = moveToward({ from: first, to: route[1]!, distance: arrows.start ? ARROW_SIZE_PX : 0 });
  const end = moveToward({ from: last, to: route[route.length - 2]!, distance: arrows.end ? ARROW_SIZE_PX : 0 });
  const curves = route.slice(1, -1).map((corner, index, corners) => {
    const next = corners[index + 1];
    const stop = next ? getMiddle({ from: corner, to: next }) : end;
    return `Q ${corner.x} ${corner.y} ${stop.x} ${stop.y}`;
  });
  return [`M ${first.x} ${first.y}`, `L ${start.x} ${start.y}`, ...curves, `L ${last.x} ${last.y}`].join(" ");
}
