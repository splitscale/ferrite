"use client";

import { Handle, Position } from "@xyflow/react";

const HIDDEN_HANDLE = "!pointer-events-none !inset-0 !size-px !min-w-0 !min-h-0 !border-0 !opacity-0";

export function FlowAnchorNode() {
  return (
    <div data-slot="flow-anchor" className="pointer-events-none relative size-px">
      <Handle type="target" position={Position.Left} isConnectable={false} className={HIDDEN_HANDLE} />
      <Handle type="source" position={Position.Right} isConnectable={false} className={HIDDEN_HANDLE} />
    </div>
  );
}
