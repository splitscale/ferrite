import { ConnectionMode, type Connection, type ConnectionState, type HandleBounds, type HandleType, type IsValidConnection } from "@xyflow/react";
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
