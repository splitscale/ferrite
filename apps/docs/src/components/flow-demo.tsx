'use client';

import { ContextMenu, ContextMenuTrigger, cn } from '@splitscale/ferrite';
import { FlowCanvas, useFlowContextMenu, useFlowEdges } from '@splitscale/ferrite-flow';
import { ReactFlowProvider, type Edge, type Node, type ReactFlowProps } from '@xyflow/react';
import { FlowConnectionMenu } from '@/components/flow-connection-menu';

function FlowDemoCanvas<NodeType extends Node, EdgeType extends Edge>({
  className,
  defaultEdges = [],
  ...props
}: ReactFlowProps<NodeType, EdgeType>) {
  const [edges, , connections] = useFlowEdges<EdgeType>(defaultEdges);
  const [target, menu] = useFlowContextMenu<NodeType, EdgeType>();

  return (
    <ContextMenu>
      <ContextMenuTrigger className={cn('h-72 w-full overflow-hidden rounded-sm border border-border', className)}>
        <FlowCanvas<NodeType, EdgeType>
          edges={edges}
          {...connections}
          {...menu}
          zoomOnScroll={false}
          preventScrolling={false}
          fitViewOptions={{ maxZoom: 1, padding: '24px' }}
          {...props}
        />
      </ContextMenuTrigger>
      <FlowConnectionMenu target={target} />
    </ContextMenu>
  );
}

export function FlowDemo<NodeType extends Node, EdgeType extends Edge>(props: ReactFlowProps<NodeType, EdgeType>) {
  return (
    <ReactFlowProvider>
      <FlowDemoCanvas<NodeType, EdgeType> {...props} />
    </ReactFlowProvider>
  );
}
