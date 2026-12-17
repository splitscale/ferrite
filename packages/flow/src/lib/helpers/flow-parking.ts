import type { Connection, Edge, FinalConnectionState, HandleType, Node, XYPosition } from "@xyflow/react";
import { FLOW_ANCHOR_TYPE, PARKED_EDGE_CLASS, RECONNECT_RADIUS_PX } from "@/lib/constants/flow";
import type { FlowAnchorData } from "@/lib/types/flow";

export function getClientPoint(event: MouseEvent | TouchEvent): XYPosition {
  const point = "changedTouches" in event ? event.changedTouches[0] : event;
  return { x: point?.clientX ?? 0, y: point?.clientY ?? 0 };
}

export function isAnchorId(id: string): boolean {
  return id.startsWith(`${FLOW_ANCHOR_TYPE}-`);
}

export function createAnchor({ position, end }: { position: XYPosition; end: HandleType }): Node<FlowAnchorData> {
  const shift = end === "target" ? RECONNECT_RADIUS_PX : -RECONNECT_RADIUS_PX;
  return {
    id: `${FLOW_ANCHOR_TYPE}-${crypto.randomUUID()}`,
    type: FLOW_ANCHOR_TYPE,
    position: { x: position.x + shift, y: position.y },
    data: { end },
    draggable: false,
    selectable: false,
    connectable: false,
    focusable: false,
    className: "!pointer-events-none",
  };
}

export function getAnchorEnd(state: FinalConnectionState): HandleType {
  return state.fromHandle?.type === "target" ? "source" : "target";
}

export function createParkedEdge({
  state,
  anchorId,
  newEdge,
}: {
  state: FinalConnectionState;
  anchorId: string;
  newEdge?: Partial<Edge>;
}): Edge | null {
  const { fromNode, fromHandle } = state;
  if (!fromNode || !fromHandle) return null;
  const ends =
    fromHandle.type === "source"
      ? { source: fromNode.id, sourceHandle: fromHandle.id ?? null, target: anchorId, targetHandle: null }
      : { source: anchorId, sourceHandle: null, target: fromNode.id, targetHandle: fromHandle.id ?? null };
  return { ...newEdge, id: `parked-${crypto.randomUUID()}`, ...ends, className: PARKED_EDGE_CLASS };
}

export function parkEdgeEnd<EdgeType extends Edge>({
  edge,
  end,
  anchorId,
}: {
  edge: EdgeType;
  end: HandleType;
  anchorId: string;
}): EdgeType {
  const moved = end === "source" ? { source: anchorId, sourceHandle: null } : { target: anchorId, targetHandle: null };
  return { ...edge, ...moved, className: PARKED_EDGE_CLASS };
}

export function unparkEdge<EdgeType extends Edge>(edge: EdgeType): EdgeType {
  if (isAnchorId(edge.source) || isAnchorId(edge.target)) return edge;
  return { ...edge, className: undefined };
}

export function getAnchorEnds(edges: readonly Edge[]): string[] {
  return edges.flatMap((edge) => [edge.source, edge.target]).filter(isAnchorId);
}

export function getReleasedAnchors({ oldEdge, connection }: { oldEdge: Edge; connection: Connection }): string[] {
  const kept = new Set([connection.source, connection.target]);
  return getAnchorEnds([oldEdge]).filter((id) => !kept.has(id));
}

export function isEditableTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}
