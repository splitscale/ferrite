"use client";

import { useNodeId, useReactFlow, type HandleType } from "@xyflow/react";
import { useMemo, type CSSProperties } from "react";
import { getDropInset } from "@/lib/helpers/flow-handle";

export function useFlowHandleDropZone({ type, id, active }: { type: HandleType; id?: string | null; active: boolean }): CSSProperties | undefined {
  const nodeId = useNodeId();
  const { getInternalNode } = useReactFlow();

  return useMemo(() => {
    if (!active || !nodeId) return undefined;
    const inset = getDropInset({ node: getInternalNode(nodeId), type, id: id ?? null });
    return inset ? { ["--flow-drop-inset" as string]: inset } : undefined;
  }, [active, nodeId, type, id, getInternalNode]);
}
