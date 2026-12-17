"use client";

import { useNodeConnections, type HandleType } from "@xyflow/react";
import { useCallback, type MouseEvent } from "react";
import { pickUpEdgeEnd } from "@/lib/helpers/flow-handle";
import { isGhostEdgeId } from "@/lib/helpers/flow-parking";

export function useFlowHandlePickup({ type, id, enabled }: { type: HandleType; id?: string | null; enabled: boolean }) {
  const connections = useNodeConnections({ handleType: type, handleId: id ?? undefined });
  const edgeId = connections.filter((connection) => !isGhostEdgeId(connection.edgeId)).at(-1)?.edgeId;

  return useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!enabled || type !== "target" || !edgeId) return;
      if (pickUpEdgeEnd({ event, edgeId })) event.stopPropagation();
    },
    [enabled, type, edgeId],
  );
}
