import type { Connection, Edge, FinalConnectionState, HandleType, Node, XYPosition } from "@xyflow/react";
import { FLOW_ANCHOR_TYPE, GHOST_EDGE_CLASS, GHOST_EDGE_PREFIX } from "@/lib/constants/flow";

export function getClientPoint(event: MouseEvent | TouchEvent): XYPosition {
  const point = "changedTouches" in event ? event.changedTouches[0] : event;
  return { x: point?.clientX ?? 0, y: point?.clientY ?? 0 };
}

export function isAnchorId(id: string): boolean {
  return id.startsWith(`${FLOW_ANCHOR_TYPE}-`);
}

export function createAnchor(position: XYPosition): Node {
  return {
    id: `${FLOW_ANCHOR_TYPE}-${crypto.randomUUID()}`,
    type: FLOW_ANCHOR_TYPE,
    position,
    data: {},
    draggable: false,
    selectable: false,
    connectable: false,
    focusable: false,
    className: "!pointer-events-none",
  };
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
  return { ...newEdge, id: `parked-${crypto.randomUUID()}`, ...ends };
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
  return { ...edge, ...moved };
}

export function getMovedEnd(fixedEnd: HandleType): HandleType {
  return fixedEnd === "source" ? "target" : "source";
}

export function isParkedEdge(edge: Edge): boolean {
  return isAnchorId(edge.source) || isAnchorId(edge.target);
}

export function isGhostEdgeId(id: string): boolean {
  return id.startsWith(GHOST_EDGE_PREFIX);
}

export function createGhostEdge<EdgeType extends Edge>(edge: EdgeType): EdgeType {
  return {
    ...edge,
    id: `${GHOST_EDGE_PREFIX}${edge.id}`,
    className: GHOST_EDGE_CLASS,
    selected: false,
    selectable: false,
    reconnectable: false,
    focusable: false,
    deletable: false,
  };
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
