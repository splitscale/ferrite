"use client";

import { useNodeId, useReactFlow, type HandleType } from "@xyflow/react";
import { useCallback, type MouseEvent } from "react";
import { pickUpEdgeEnd } from "@/lib/helpers/flow-handle";
import { excludeGhostConnections } from "@/lib/helpers/flow-parking";

export function useFlowHandlePickup({ type, id, enabled }: { type: HandleType; id?: string | null; enabled: boolean }) {
  const nodeId = useNodeId();
  const { getNodeConnections } = useReactFlow();

  return useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!enabled || type !== "target" || !nodeId) return;
      const connections = excludeGhostConnections(getNodeConnections({ nodeId, type, handleId: id }));
      const edgeId = connections.at(-1)?.edgeId;
      if (edgeId && pickUpEdgeEnd({ event, edgeId, end: type })) event.stopPropagation();
    },
    [enabled, type, id, nodeId, getNodeConnections],
  );
}
