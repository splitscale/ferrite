"use client";

import {
  addEdge,
  reconnectEdge,
  useEdgesState,
  type Connection,
  type Edge,
  type FinalConnectionState,
  type HandleType,
} from "@xyflow/react";
import { useCallback } from "react";
import { KEEP_EDGE_ID } from "@/lib/constants/flow";

export function useFlowEdges<EdgeType extends Edge = Edge>(
  initialEdges: EdgeType[],
  { newEdge }: { newEdge?: Partial<Edge> } = {},
) {
  const [edges, setEdges, onEdgesChange] = useEdgesState<EdgeType>(initialEdges);

  const onConnect = useCallback(
    (connection: Connection) => setEdges((current) => addEdge({ ...newEdge, ...connection }, current)),
    [setEdges, newEdge],
  );

  const onReconnect = useCallback(
    (oldEdge: EdgeType, connection: Connection) =>
      setEdges((current) => reconnectEdge(oldEdge, connection, current, KEEP_EDGE_ID)),
    [setEdges],
  );

  const onReconnectEnd = useCallback(
    (_event: MouseEvent | TouchEvent, edge: EdgeType, _handleType: HandleType, state: FinalConnectionState) => {
      if (state.isValid) return;
      setEdges((current) => current.filter((item) => item.id !== edge.id));
    },
    [setEdges],
  );

  return [edges, setEdges, { onEdgesChange, onConnect, onReconnect, onReconnectEnd }] as const;
}
