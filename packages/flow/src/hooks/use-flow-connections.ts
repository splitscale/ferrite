"use client";

import {
  reconnectEdge,
  useReactFlow,
  type Connection,
  type Edge,
  type FinalConnectionState,
  type HandleType,
  type OnDelete,
} from "@xyflow/react";
import { useCallback } from "react";
import { useFlowEdges } from "@/hooks/use-flow-edges";
import { useFlowHistory } from "@/hooks/use-flow-history";
import { RECONNECT_RADIUS_PX } from "@/lib/constants/flow";
import {
  createAnchor,
  createParkedEdge,
  getAnchorEnd,
  getAnchorEnds,
  getClientPoint,
  getReleasedAnchors,
  isAnchorId,
  parkEdgeEnd,
  unparkEdge,
} from "@/lib/helpers/flow-parking";
import type { FlowSnapshot } from "@/lib/types/flow";

export function useFlowConnections<EdgeType extends Edge = Edge>(
  initialEdges: EdgeType[],
  { newEdge }: { newEdge?: Partial<Edge> } = {},
) {
  const [edges, setEdges, base] = useFlowEdges<EdgeType>(initialEdges, { newEdge });
  const { getNodes, getEdges, setNodes, screenToFlowPosition } = useReactFlow();

  const read = useCallback((): FlowSnapshot => ({ nodes: getNodes(), edges: getEdges() }), [getNodes, getEdges]);
  const restore = useCallback(
    (snapshot: FlowSnapshot) => {
      setNodes(snapshot.nodes);
      setEdges(snapshot.edges as EdgeType[]);
    },
    [setNodes, setEdges],
  );
  const history = useFlowHistory({ read, restore });

  const removeAnchors = useCallback(
    (ids: readonly string[]) => {
      if (ids.length === 0) return;
      const removed = new Set(ids);
      setNodes((current) => current.filter((node) => !removed.has(node.id)));
    },
    [setNodes],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      history.record();
      base.onConnect(connection);
    },
    [history, base],
  );

  const onConnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, state: FinalConnectionState) => {
      if (state.isValid || !state.fromNode) return;
      const anchor = createAnchor({ position: screenToFlowPosition(getClientPoint(event)), end: getAnchorEnd(state) });
      const edge = createParkedEdge({ state, anchorId: anchor.id, newEdge });
      if (!edge) return;
      history.record();
      setNodes((current) => [...current, anchor]);
      setEdges((current) => [...current, edge as EdgeType]);
    },
    [history, newEdge, screenToFlowPosition, setNodes, setEdges],
  );

  const onReconnect = useCallback(
    (oldEdge: EdgeType, connection: Connection) => {
      history.record();
      setEdges((current) => reconnectEdge(oldEdge, connection, current).map(unparkEdge));
      removeAnchors(getReleasedAnchors({ oldEdge, connection }));
    },
    [history, setEdges, removeAnchors],
  );

  const onReconnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, edge: EdgeType, end: HandleType, state: FinalConnectionState) => {
      if (state.isValid) return;
      const anchor = createAnchor({ position: screenToFlowPosition(getClientPoint(event)), end });
      const previous = end === "source" ? edge.source : edge.target;
      history.record();
      setNodes((current) => [...current, anchor]);
      setEdges((current) => current.map((item) => (item.id === edge.id ? parkEdgeEnd({ edge: item, end, anchorId: anchor.id }) : item)));
      if (isAnchorId(previous)) removeAnchors([previous]);
    },
    [history, screenToFlowPosition, setNodes, setEdges, removeAnchors],
  );

  const onBeforeDelete = useCallback(async () => {
    history.record();
    return true;
  }, [history]);

  const onDelete = useCallback<OnDelete>(
    ({ edges: deleted }) => removeAnchors(getAnchorEnds(deleted)),
    [removeAnchors],
  );

  return [
    edges,
    setEdges,
    {
      onEdgesChange: base.onEdgesChange,
      onConnect,
      onConnectEnd,
      onReconnect,
      onReconnectEnd,
      onBeforeDelete,
      onDelete,
      onPointerDownCapture: history.onPointerDownCapture,
      reconnectRadius: RECONNECT_RADIUS_PX,
    },
    { undo: history.undo, redo: history.redo },
  ] as const;
}
