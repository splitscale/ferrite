"use client";

import {
  useReactFlow,
  type Connection,
  type Edge,
  type FinalConnectionState,
  type HandleType,
  type ConnectionLineComponentProps,
  type OnDelete,
  type XYPosition,
} from "@xyflow/react";
import { createElement, useCallback, useMemo, useRef, useState } from "react";
import { FlowConnectionLine, type FlowEdgeStyle } from "@/components/flow-edge";
import { useFlowEdges } from "@/hooks/use-flow-edges";
import { useFlowHistory } from "@/hooks/use-flow-history";
import {
  createAnchor,
  createParkedEdge,
  getAnchorEnds,
  getClientPoint,
  getMovedEnd,
  getReleasedAnchors,
  isAnchorId,
  parkEdgeEnd,
  selectOnly,
  createGhostEdge,
  excludeGhostEdges,
  isGhostEdgeId,
  isNearPoint,
  isParkedEdge,
} from "@/lib/helpers/flow-parking";
import type { FlowSnapshot } from "@/lib/types/flow";

export function useFlowConnections<EdgeType extends Edge = Edge>(
  initialEdges: EdgeType[],
  { newEdge }: { newEdge?: Partial<Edge> } = {},
) {
  const [edges, setEdges, { onEdgesChange, onConnect: connect, onReconnect: reconnect }] = useFlowEdges<EdgeType>(initialEdges, {
    newEdge,
  });
  const { getNodes, getEdges, setNodes, screenToFlowPosition } = useReactFlow();

  const read = useCallback(
    (): FlowSnapshot => ({ nodes: getNodes(), edges: excludeGhostEdges(getEdges()) }),
    [getNodes, getEdges],
  );
  const restore = useCallback(
    (snapshot: FlowSnapshot) => {
      setNodes(snapshot.nodes);
      setEdges(snapshot.edges as EdgeType[]);
    },
    [setNodes, setEdges],
  );
  const { record, undo, redo, onPointerDownCapture } = useFlowHistory({ read, restore });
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
      setNodes((current) => selectOnly({ items: current }));
      setEdges((current) => {
        const selected = selectOnly({ items: current, id: edge.id });
        return isParkedEdge(edge) ? selected : [...selected, createGhostEdge(edge)];
      });
    },
    [setNodes, setEdges],
  );
  const removeGhosts = useCallback(
    () => setEdges((current) => excludeGhostEdges(current)),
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
      record();
      connect(connection);
    },
    [record, connect],
  );

  const placeAnchor = useCallback(
    (position: XYPosition) => {
      const anchor = createAnchor(position);
      record();
      setNodes((current) => [...current, anchor]);
      return anchor.id;
    },
    [record, setNodes],
  );

  const onConnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, state: FinalConnectionState) => {
      const { fromNode, fromHandle } = state;
      if (reconnecting.current || state.isValid || !fromNode || !fromHandle) return;
      const position = screenToFlowPosition(getClientPoint(event));
      if (isNearPoint({ point: position, origin: state.from })) return;
      const anchorId = placeAnchor(position);
      const edge = createParkedEdge({ fromNode, fromHandle, anchorId, newEdge });
      setNodes((current) => selectOnly({ items: current }));
      setEdges((current) => [...selectOnly({ items: current, id: edge.id }), edge as EdgeType]);
    },
    [placeAnchor, newEdge, setNodes, setEdges, screenToFlowPosition],
  );

  const onReconnect = useCallback(
    (oldEdge: EdgeType, connection: Connection) => {
      record();
      reconnect(oldEdge, connection);
      removeAnchors(getReleasedAnchors({ oldEdge, connection }));
    },
    [record, reconnect, removeAnchors],
  );

  const onReconnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, edge: EdgeType, fixedEnd: HandleType, state: FinalConnectionState) => {
      queueMicrotask(() => {
        reconnecting.current = false;
      });
      removeGhosts();
      if (state.isValid) return;
      const end = getMovedEnd(fixedEnd);
      const previous = end === "source" ? edge.source : edge.target;
      const anchorId = placeAnchor(screenToFlowPosition(getClientPoint(event)));
      setEdges((current) => current.map((item) => (item.id === edge.id ? parkEdgeEnd({ edge: item, end, anchorId }) : item)));
      removeAnchors([previous].filter(isAnchorId));
    },
    [placeAnchor, setEdges, removeAnchors, removeGhosts, screenToFlowPosition],
  );

  const onBeforeDelete = useCallback(async () => {
    record();
    return true;
  }, [record]);

  const onDelete = useCallback<OnDelete>(
    ({ edges: deleted }) => removeAnchors(getAnchorEnds(deleted)),
    [removeAnchors],
  );

  return [
    edges,
    setEdges,
    {
      onEdgesChange,
      onConnect,
      onConnectStart,
      onConnectEnd,
      onReconnect,
      onReconnectStart,
      onReconnectEnd,
      onBeforeDelete,
      onDelete,
      onPointerDownCapture,
      connectionLineComponent,
    },
    { undo, redo },
  ] as const;
}
