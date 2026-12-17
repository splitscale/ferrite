"use client";

import {
  reconnectEdge,
  useReactFlow,
  type Connection,
  type Edge,
  type FinalConnectionState,
  type HandleType,
  type ConnectionLineComponentProps,
  type OnDelete,
} from "@xyflow/react";
import { createElement, useCallback, useMemo, useRef, useState } from "react";
import { FlowConnectionLine, type FlowEdgeStyle } from "@/components/flow-edge";
import { useFlowEdges } from "@/hooks/use-flow-edges";
import { useFlowHistory } from "@/hooks/use-flow-history";
import { KEEP_EDGE_ID, RECONNECT_RADIUS_PX } from "@/lib/constants/flow";
import {
  createAnchor,
  createParkedEdge,
  getAnchorEnds,
  getClientPoint,
  getMovedEnd,
  getReleasedAnchors,
  isAnchorId,
  parkEdgeEnd,
  createGhostEdge,
  isGhostEdgeId,
  isParkedEdge,
} from "@/lib/helpers/flow-parking";
import type { FlowSnapshot } from "@/lib/types/flow";

export function useFlowConnections<EdgeType extends Edge = Edge>(
  initialEdges: EdgeType[],
  { newEdge }: { newEdge?: Partial<Edge> } = {},
) {
  const [edges, setEdges, base] = useFlowEdges<EdgeType>(initialEdges, { newEdge });
  const { getNodes, getEdges, setNodes, screenToFlowPosition } = useReactFlow();

  const read = useCallback(
    (): FlowSnapshot => ({ nodes: getNodes(), edges: getEdges().filter((edge) => !isGhostEdgeId(edge.id)) }),
    [getNodes, getEdges],
  );
  const restore = useCallback(
    (snapshot: FlowSnapshot) => {
      setNodes(snapshot.nodes);
      setEdges(snapshot.edges as EdgeType[]);
    },
    [setNodes, setEdges],
  );
  const history = useFlowHistory({ read, restore });
  const newEdgeStyle = newEdge?.data as FlowEdgeStyle | undefined;
  const [lineStyle, setLineStyle] = useState<FlowEdgeStyle | undefined>(newEdgeStyle);
  const connectionLineComponent = useMemo(
    () => (props: ConnectionLineComponentProps) => createElement(FlowConnectionLine, { ...props, edgeStyle: lineStyle }),
    [lineStyle],
  );

  const reconnecting = useRef(false);

  const onConnectStart = useCallback(() => {
    if (!reconnecting.current) setLineStyle(newEdgeStyle);
  }, [newEdgeStyle]);
  const onReconnectStart = useCallback(
    (_event: unknown, edge: EdgeType) => {
      reconnecting.current = true;
      setLineStyle(edge.data as FlowEdgeStyle | undefined);
      if (!isParkedEdge(edge)) setEdges((current) => [...current, createGhostEdge(edge)]);
    },
    [setEdges],
  );
  const removeGhosts = useCallback(
    () => setEdges((current) => current.filter((edge) => !isGhostEdgeId(edge.id))),
    [setEdges],
  );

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
      if (reconnecting.current || state.isValid || !state.fromNode) return;
      const anchor = createAnchor(screenToFlowPosition(getClientPoint(event)));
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
      setEdges((current) => reconnectEdge(oldEdge, connection, current, KEEP_EDGE_ID));
      removeAnchors(getReleasedAnchors({ oldEdge, connection }));
    },
    [history, setEdges, removeAnchors],
  );

  const onReconnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, edge: EdgeType, fixedEnd: HandleType, state: FinalConnectionState) => {
      queueMicrotask(() => {
        reconnecting.current = false;
      });
      removeGhosts();
      if (state.isValid) return;
      const end = getMovedEnd(fixedEnd);
      const anchor = createAnchor(screenToFlowPosition(getClientPoint(event)));
      const previous = end === "source" ? edge.source : edge.target;
      history.record();
      setNodes((current) => [...current, anchor]);
      setEdges((current) => current.map((item) => (item.id === edge.id ? parkEdgeEnd({ edge: item, end, anchorId: anchor.id }) : item)));
      if (isAnchorId(previous)) removeAnchors([previous]);
    },
    [history, screenToFlowPosition, setNodes, setEdges, removeAnchors, removeGhosts],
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
      onConnectStart,
      onConnectEnd,
      onReconnect,
      onReconnectStart,
      onReconnectEnd,
      onBeforeDelete,
      onDelete,
      onPointerDownCapture: history.onPointerDownCapture,
      reconnectRadius: RECONNECT_RADIUS_PX,
      connectionLineComponent,
    },
    { undo: history.undo, redo: history.redo },
  ] as const;
}
