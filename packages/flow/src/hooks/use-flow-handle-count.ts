"use client";

import { useNodeConnections, type HandleType } from "@xyflow/react";
import { isGhostEdgeId } from "@/lib/helpers/flow-parking";

export function useFlowHandleCount({ type, id }: { type: HandleType; id?: string | null }) {
  return useNodeConnections({ handleType: type, handleId: id ?? undefined }).filter(
    (connection) => !isGhostEdgeId(connection.edgeId),
  ).length;
}
