import { ConnectionMode, Position, type Connection, type ConnectionState, type HandleBounds, type HandleType, type InternalNode, type IsValidConnection } from "@xyflow/react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { EDGE_UPDATER_SELECTOR, PRIMARY_BUTTON, PRIMARY_BUTTONS } from "@/lib/constants/flow";
import type { FlowConnectIntent } from "@/lib/types/flow";

type HandleEnd = Pick<HandleBounds, "nodeId" | "id" | "type">;

interface HandleRef {
  readonly nodeId: string | null;
  readonly id: string | null;
  readonly type: HandleType;
}

interface ConnectRules {
  readonly connectionMode: ConnectionMode;
  readonly isValidConnection: IsValidConnection | undefined;
  readonly full: boolean;
}

function isSameHandle({ bounds, handle }: { bounds: HandleEnd; handle: HandleRef }) {
  return bounds.nodeId === handle.nodeId && (bounds.id ?? null) === handle.id && bounds.type === handle.type;
}

function toConnection({ from, handle }: { from: HandleEnd; handle: HandleRef & { nodeId: string } }): Connection {
  const fromEnd = { node: from.nodeId, handle: from.id ?? null };
  const toEnd = { node: handle.nodeId, handle: handle.id };
  const [source, target] = from.type === "source" ? [fromEnd, toEnd] : [toEnd, fromEnd];
  return { source: source.node, sourceHandle: source.handle, target: target.node, targetHandle: target.handle };
}

function isCompatible({ from, handle, rules }: { from: HandleEnd; handle: HandleRef & { nodeId: string }; rules: ConnectRules }) {
  if (rules.full) return false;
  if (rules.connectionMode === ConnectionMode.Strict && from.type === handle.type) return false;
  return rules.isValidConnection?.(toConnection({ from, handle })) ?? true;
}

export function getConnectIntent({
  connection,
  clickStart,
  handle,
  rules,
}: {
  connection: ConnectionState;
  clickStart: HandleEnd | null;
  handle: HandleRef;
  rules: ConnectRules;
}): FlowConnectIntent {
  const { nodeId } = handle;
  const from = connection.inProgress ? connection.fromHandle : clickStart;
  if (!from || nodeId === null) return "idle";
  if (isSameHandle({ bounds: from, handle })) return "idle";
  if (!isCompatible({ from, handle: { ...handle, nodeId }, rules })) return "incompatible";
  if (connection.inProgress && connection.toHandle && isSameHandle({ bounds: connection.toHandle, handle })) return "over";
  return "candidate";
}

export function getMeterSegments({ count, max }: { count: number; max: number }) {
  const step = 1 / max;
  const filled = Math.min(count, max) * step;
  return { filled, step };
}

export function pickUpEdgeEnd({
  event,
  edgeId,
  end,
}: {
  event: ReactMouseEvent<Element>;
  edgeId: string;
  end: HandleType;
}): boolean {
  if (event.button !== PRIMARY_BUTTON) return false;
  const flow = event.currentTarget.closest(".react-flow");
  const updater = flow?.querySelector(`.react-flow__edge[data-id="${CSS.escape(edgeId)}"] ${EDGE_UPDATER_SELECTOR[end]}`);
  if (!updater) return false;
  event.preventDefault();
  updater.dispatchEvent(
    new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
      clientX: event.clientX,
      clientY: event.clientY,
      button: PRIMARY_BUTTON,
      buttons: PRIMARY_BUTTONS,
    }),
  );
  return true;
}

function getDropSpan({ own, others, size }: { own: number; others: readonly number[]; size: number }): readonly [number, number] {
  const before = others.filter((other) => other < own);
  const after = others.filter((other) => other > own);
  const start = before.length > 0 ? (Math.max(...before) + own) / 2 : 0;
  const end = after.length > 0 ? (Math.min(...after) + own) / 2 : size;
  return [Math.min(start, own), Math.max(end, own)];
}

export function getDropInset({ node, type, id }: { node: InternalNode | undefined; type: HandleType; id: string | null }): string | undefined {
  const { width, height } = node?.measured ?? {};
  const handles = node?.internals.handleBounds?.[type];
  const own = handles?.find((handle) => (handle.id ?? null) === id);
  if (!handles || !own || !width || !height) return undefined;
  const center = ({ x, y, width: handleWidth, height: handleHeight }: HandleBounds) => ({ x: x + handleWidth / 2, y: y + handleHeight / 2 });
  const ownCenter = center(own);
  const centers = handles.filter((handle) => handle !== own).map(center);
  const isColumn = own.position === Position.Left || own.position === Position.Right;
  const [left, right] = isColumn ? [0, width] : getDropSpan({ own: ownCenter.x, others: centers.map(({ x }) => x), size: width });
  const [top, bottom] = isColumn ? getDropSpan({ own: ownCenter.y, others: centers.map(({ y }) => y), size: height }) : [0, height];
  const insets = [top - own.y, own.x + own.width - right, own.y + own.height - bottom, left - own.x];
  return insets.map((inset) => `${Math.min(inset, 0)}px`).join(" ");
}
