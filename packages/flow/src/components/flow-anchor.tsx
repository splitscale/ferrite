"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { RECONNECT_RADIUS_PX } from "@/lib/constants/flow";
import type { FlowAnchorData } from "@/lib/types/flow";

const HIDDEN_HANDLE = "!pointer-events-none !inset-0 !size-px !min-w-0 !min-h-0 !border-0 !opacity-0";

export function FlowAnchorNode({ data }: NodeProps<Node<FlowAnchorData>>) {
  const ringLeft = data.end === "target" ? -2 * RECONNECT_RADIUS_PX : 0;
  return (
    <div data-slot="flow-anchor" data-end={data.end} className="pointer-events-none relative size-px">
      <span
        className="absolute rounded-full border border-dashed border-fg-muted bg-surface"
        style={{
          left: ringLeft,
          top: -RECONNECT_RADIUS_PX,
          width: 2 * RECONNECT_RADIUS_PX,
          height: 2 * RECONNECT_RADIUS_PX,
        }}
      />
      <Handle type="target" position={Position.Left} isConnectable={false} className={HIDDEN_HANDLE} />
      <Handle type="source" position={Position.Right} isConnectable={false} className={HIDDEN_HANDLE} />
    </div>
  );
}
