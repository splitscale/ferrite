import type { Connection, Edge, HandleBounds, HandleType, Node, NodeConnection, XYPosition } from "@xyflow/react";
import { FLOW_ANCHOR_TYPE, GHOST_EDGE_CLASS, GHOST_EDGE_PREFIX, PARKED_EDGE_PREFIX, RECONNECT_RADIUS_PX } from "@/lib/constants/flow";
import type { FlowLooseEnds } from "@/lib/types/flow";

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
  fromNode,
  fromHandle,
  anchorId,
  newEdge,
}: {
  fromNode: Node;
  fromHandle: HandleBounds;
  anchorId: string;
  newEdge?: Partial<Edge>;
}): Edge {
  const handle = fromHandle.id ?? null;
  const ends =
    fromHandle.type === "source"
      ? { source: fromNode.id, sourceHandle: handle, target: anchorId, targetHandle: null }
      : { source: anchorId, sourceHandle: null, target: fromNode.id, targetHandle: handle };
  return { ...newEdge, id: `${PARKED_EDGE_PREFIX}${crypto.randomUUID()}`, ...ends, selected: true };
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

export function getLooseEnds({ source, target }: Pick<Edge, "source" | "target">): FlowLooseEnds {
  return { source: isAnchorId(source), target: isAnchorId(target) };
}

export function selectOnly<Item extends { id: string; selected?: boolean }>({ items, id }: { items: Item[]; id?: string }): Item[] {
  return items.map((item) => (Boolean(item.selected) === (item.id === id) ? item : { ...item, selected: item.id === id }));
}

export function isGhostEdgeId(id: string): boolean {
  return id.startsWith(GHOST_EDGE_PREFIX);
}

export function excludeGhostEdges<EdgeType extends Edge>(edges: readonly EdgeType[]): EdgeType[] {
  return edges.filter((edge) => !isGhostEdgeId(edge.id));
}

export function excludeGhostConnections(connections: readonly NodeConnection[]): NodeConnection[] {
  return connections.filter((connection) => !isGhostEdgeId(connection.edgeId));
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

export function isNearPoint({ point, origin }: { point: XYPosition; origin: XYPosition }): boolean {
  return Math.hypot(point.x - origin.x, point.y - origin.y) < RECONNECT_RADIUS_PX;
}
