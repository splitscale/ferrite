'use client';

import { FlowCanvas } from '@splitscale/ferrite-blocks';
import type { Edge, Node, ReactFlowProps } from '@xyflow/react';
import { cn } from '@splitscale/ferrite';

export function FlowDemo<NodeType extends Node, EdgeType extends Edge>({
  className,
  ...props
}: ReactFlowProps<NodeType, EdgeType>) {
  return (
    <div className={cn('h-72 w-full overflow-hidden rounded-sm border border-border', className)}>
      <FlowCanvas<NodeType, EdgeType> zoomOnScroll={false} preventScrolling={false} fitViewOptions={{ maxZoom: 1, padding: '24px' }} {...props} />
    </div>
  );
}
