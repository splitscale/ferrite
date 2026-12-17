"use client";

import { useNodeConnections, type HandleType } from "@xyflow/react";

export function useFlowHandleCount({ type, id }: { type: HandleType; id?: string | null }) {
  return useNodeConnections({ handleType: type, handleId: id ?? undefined }).length;
}
