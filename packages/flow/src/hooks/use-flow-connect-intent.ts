"use client";

import { useConnection, useNodeId, useOptionsStore, type HandleType } from "@xyflow/react";
import { getConnectIntent } from "@/lib/helpers/flow-handle";

export function useFlowConnectIntent({ type, id, full }: { type: HandleType; id?: string | null; full: boolean }) {
  const nodeId = useNodeId();
  const connectionMode = useOptionsStore((state) => state.connectionMode);
  const isValidConnection = useOptionsStore((state) => state.isValidConnection);
  return useConnection((connection) =>
    getConnectIntent({ connection, handle: { nodeId, id: id ?? null, type }, rules: { connectionMode, isValidConnection, full } }),
  );
}
