"use client";

import { Handle } from "@xyflow/react";
import { cn } from "@splitscale/ferrite";
import { ANCHOR_HANDLES } from "@/lib/constants/flow";
import { COLLAPSED_HANDLE_CLASS } from "@/lib/constants/flow-styles";

export function FlowAnchorNode() {
  return (
    <div data-slot="flow-anchor" className="pointer-events-none relative size-px">
      {ANCHOR_HANDLES.map(({ type, position }) => (
        <Handle
          key={type}
          type={type}
          position={position}
          isConnectable={false}
          className={cn(COLLAPSED_HANDLE_CLASS, "!size-px")}
        />
      ))}
    </div>
  );
}
