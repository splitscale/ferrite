'use client';

import { ContextMenu, ContextMenuTrigger, cn } from '@splitscale/ferrite';
import { FLOW_ANCHOR_NODE_TYPES, FlowCanvas, useFlowConnections, useFlowContextMenu } from '@splitscale/ferrite-flow';
import { ReactFlowProvider, type Edge, type Node, type ReactFlowProps } from '@xyflow/react';
import { useMemo } from 'react';
import { FlowConnectionEdge } from '@/components/flow-connection-edge';
import { FlowConnectionMenu } from '@/components/flow-connection-menu';
import { NEW_EDGE } from '@/lib/constants/flow-demo';

function FlowDemoCanvas<NodeType extends Node, EdgeType extends Edge>({
  className,
  defaultEdges = [],
  edgeTypes,
  nodeTypes,
  ...props
}: ReactFlowProps<NodeType, EdgeType>) {
  const [edges, , connections] = useFlowConnections<EdgeType>(defaultEdges, { newEdge: NEW_EDGE });
  const allNodeTypes = useMemo(() => ({ ...FLOW_ANCHOR_NODE_TYPES, ...nodeTypes }), [nodeTypes]);
  const allEdgeTypes = useMemo(() => ({ default: FlowConnectionEdge, ...edgeTypes }), [edgeTypes]);
  const [target, menu] = useFlowContextMenu<NodeType, EdgeType>();

  return (
    <ContextMenu>
      <ContextMenuTrigger className={cn('h-72 w-full overflow-hidden rounded-sm border border-border', className)}>
        <FlowCanvas<NodeType, EdgeType>
          edges={edges}
          {...connections}
          {...menu}
          edgeTypes={allEdgeTypes}
          nodeTypes={allNodeTypes}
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
