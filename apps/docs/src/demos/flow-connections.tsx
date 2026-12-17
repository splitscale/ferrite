'use client';

import { ContextMenu, ContextMenuTrigger } from '@splitscale/ferrite';
import {
  FLOW_ANCHOR_NODE_TYPES,
  FlowCanvas,
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeTitle,
  useFlowConnections,
  useFlowContextMenu,
} from '@splitscale/ferrite-flow';
import { ReactFlowProvider, type Edge, type Node, type NodeProps } from '@xyflow/react';
import { Database, Filter, Upload } from 'lucide-react';
import { FlowConnectionEdge } from '@/components/flow-connection-edge';
import { FlowConnectionMenu } from '@/components/flow-connection-menu';
import { NEW_EDGE } from '@/lib/constants/flow-demo';

const STEPS = { source: { label: 'Orders', icon: Database }, filter: { label: 'Filter', icon: Filter }, export: { label: 'Export', icon: Upload } } as const;
type StepType = keyof typeof STEPS;

function StepNode({ type, selected }: NodeProps) {
  const step = STEPS[type as StepType];
  const Icon = step.icon;
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader>
        {type !== 'source' && <FlowHandle type="target" side="left" />}
        <FlowNodeIcon>
          <Icon />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>{step.label}</FlowNodeTitle>
        </FlowNodeHeading>
        {type !== 'export' && <FlowHandle type="source" side="right" />}
      </FlowNodeHeader>
    </FlowNode>
  );
}

const NODE_TYPES = { ...FLOW_ANCHOR_NODE_TYPES, source: StepNode, filter: StepNode, export: StepNode };
const EDGE_TYPES = { default: FlowConnectionEdge };
const NODES: Node[] = [
  { id: 'orders', type: 'source', position: { x: 0, y: 0 }, data: {} },
  { id: 'filter', type: 'filter', position: { x: 240, y: -64 }, data: {} },
  { id: 'export', type: 'export', position: { x: 480, y: 0 }, data: {} },
];
const EDGES: Edge[] = [{ id: 'orders-filter', source: 'orders', target: 'filter', data: { direction: 'forward' } }];

function ConnectionsCanvas() {
  const [edges, , connections] = useFlowConnections(EDGES, { newEdge: NEW_EDGE });
  const [target, menu] = useFlowContextMenu();

  return (
    <ContextMenu>
      <ContextMenuTrigger className="h-72 w-full overflow-hidden rounded-sm border border-border">
        <FlowCanvas
          defaultNodes={NODES}
          edges={edges}
          {...connections}
          {...menu}
          edgeTypes={EDGE_TYPES}
          nodeTypes={NODE_TYPES}
          isValidConnection={(connection) => connection.source !== connection.target}
          zoomOnScroll={false}
          preventScrolling={false}
          fitViewOptions={{ maxZoom: 1, padding: '24px' }}
        />
      </ContextMenuTrigger>
      <FlowConnectionMenu target={target} />
    </ContextMenu>
  );
}

export function FlowConnections() {
  return (
    <ReactFlowProvider>
      <ConnectionsCanvas />
    </ReactFlowProvider>
  );
}
