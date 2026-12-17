"use client";

import { useNodeConnections, type HandleType } from "@xyflow/react";
import { excludeGhostConnections } from "@/lib/helpers/flow-parking";

export function useFlowHandleCount({ type, id }: { type: HandleType; id?: string | null }) {
  return excludeGhostConnections(useNodeConnections({ handleType: type, handleId: id ?? undefined })).length;
}
