import type { Position } from "@xyflow/react";
import {
  CURVE_RADIUS_PX,
  CURVE_SCAN_RATIO,
  CURVE_SEARCH_STEPS,
  CURVE_STUB_PX,
  POSITION_DIRECTION,
} from "@/lib/constants/flow";
import type { FlowFloatingPoints } from "@/lib/types/flow";

const FULL_TURN = 2 * Math.PI;
const EPSILON = 1e-6;
const TURNS = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

type Turn = 1 | -1;

interface Point {
  readonly x: number;
  readonly y: number;
}

interface Pose extends Point {
  readonly heading: number;
}

interface Arc {
  readonly from: Point;
  readonly to: Point;
  readonly angle: number;
  readonly turn: Turn;
}

interface Curve {
  readonly radius: number;
  readonly first: Arc;
  readonly last: Arc;
}

interface CurveQuery {
  readonly start: Pose;
  readonly end: Pose;
  readonly turns: readonly [Turn, Turn];
  readonly radius: number;
}

function move({ point, heading, distance }: { point: Point; heading: number; distance: number }): Point {
  return { x: point.x + Math.cos(heading) * distance, y: point.y + Math.sin(heading) * distance };
}

function toAngle(radians: number): number {
  const angle = ((radians % FULL_TURN) + FULL_TURN) % FULL_TURN;
  return angle > FULL_TURN - EPSILON ? 0 : angle;
}

function getCenter({ pose, turn, radius }: { pose: Pose; turn: Turn; radius: number }): Point {
  return move({ point: pose, heading: pose.heading + (turn * Math.PI) / 2, distance: radius });
}

function getCurve({ start, end, turns, radius }: CurveQuery): Curve | null {
  const [firstTurn, lastTurn] = turns;
  const firstCenter = getCenter({ pose: start, turn: firstTurn, radius });
  const lastCenter = getCenter({ pose: end, turn: lastTurn, radius });
  const span = Math.hypot(lastCenter.x - firstCenter.x, lastCenter.y - firstCenter.y);
  const crosses = firstTurn !== lastTurn;
  if (crosses && span < 2 * radius) return null;
  const tilt = crosses ? firstTurn * Math.asin((2 * radius) / span) : 0;
  const heading = Math.atan2(lastCenter.y - firstCenter.y, lastCenter.x - firstCenter.x) + tilt;
  const firstAngle = toAngle(firstTurn * (heading - start.heading));
  const lastAngle = toAngle(lastTurn * (end.heading - heading));
  if (firstAngle + lastAngle > FULL_TURN + EPSILON) return null;
  const leave = move({ point: firstCenter, heading: heading - (firstTurn * Math.PI) / 2, distance: radius });
  const enter = move({ point: lastCenter, heading: heading - (lastTurn * Math.PI) / 2, distance: radius });
  return {
    radius,
    first: { from: start, to: leave, angle: firstAngle, turn: firstTurn },
    last: { from: enter, to: end, angle: lastAngle, turn: lastTurn },
  };
}

function getWidestCurve(query: CurveQuery): Curve | null {
  const step = query.radius * CURVE_SCAN_RATIO;
  for (let radius = query.radius; radius > EPSILON; radius -= step) {
    const curve = getCurve({ ...query, radius });
    if (curve) return radius === query.radius ? curve : widenCurve({ query, curve, limit: radius + step });
  }
  return null;
}

function widenCurve({ query, curve, limit }: { query: CurveQuery; curve: Curve; limit: number }): Curve {
  let widest = curve;
  let high = limit;
  for (let step = 0; step < CURVE_SEARCH_STEPS; step += 1) {
    const radius = (widest.radius + high) / 2;
    const wider = getCurve({ ...query, radius });
    if (wider) widest = wider;
    else high = radius;
  }
  return widest;
}

function getCost({ curve, radius }: { curve: Curve; radius: number }): number {
  const { first, last } = curve;
  const straight = Math.hypot(last.from.x - first.to.x, last.from.y - first.to.y);
  const length = straight + (first.angle + last.angle) * curve.radius;
  return length + radius * (radius / curve.radius - 1);
}

function toArc({ arc, radius }: { arc: Arc; radius: number }): string {
  const large = arc.angle > Math.PI ? 1 : 0;
  const sweep = arc.turn === 1 ? 1 : 0;
  return `A ${radius} ${radius} 0 ${large} ${sweep} ${arc.to.x} ${arc.to.y}`;
}

function getHeading(position: Position): number {
  const [x, y] = POSITION_DIRECTION[position];
  return Math.atan2(y, x);
}

export function getCurvePath(points: FlowFloatingPoints): readonly [string, number, number] {
  const source = { x: points.sourceX, y: points.sourceY };
  const target = { x: points.targetX, y: points.targetY };
  const distance = Math.hypot(target.x - source.x, target.y - source.y);
  const straightLine = [
    `M ${source.x} ${source.y} L ${target.x} ${target.y}`,
    (source.x + target.x) / 2,
    (source.y + target.y) / 2,
  ] as const;
  if (distance < 1) return straightLine;

  const stub = Math.min(CURVE_STUB_PX, distance / 4);
  const radius = Math.min(CURVE_RADIUS_PX, distance / 2);
  const leaving = getHeading(points.sourcePosition);
  const facing = getHeading(points.targetPosition);
  const start = { ...move({ point: source, heading: leaving, distance: stub }), heading: leaving };
  const end = { ...move({ point: target, heading: facing, distance: stub }), heading: facing + Math.PI };
  const curves = TURNS.map((turns) => getWidestCurve({ start, end, turns, radius })).filter((curve) => curve !== null);
  if (curves.length === 0) return straightLine;

  const { first, last, radius: bend } = curves.reduce((best, curve) =>
    getCost({ curve, radius }) < getCost({ curve: best, radius }) ? curve : best,
  );
  const path = [
    `M ${source.x} ${source.y}`,
    `L ${start.x} ${start.y}`,
    toArc({ arc: first, radius: bend }),
    `L ${last.from.x} ${last.from.y}`,
    toArc({ arc: last, radius: bend }),
    `L ${target.x} ${target.y}`,
  ].join(" ");
  return [path, (first.to.x + last.from.x) / 2, (first.to.y + last.from.y) / 2];
}
