'use client';

import { FlowHandle, FlowMiniMap, FlowNode, FlowNodeContent } from '@splitscale/ferrite-flow';
import type { Edge, Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const COLUMNS = 6;
const ROWS = 4;
const GAP_X = 200;
const GAP_Y = 72;

function StepNode({ data, selected }: NodeProps<Node<{ label: string }>>) {
  return (
    <FlowNode selected={selected} className="min-w-32">
      <FlowHandle type="target" side="left" />
      <FlowNodeContent className="py-1.5 text-body-sm">{data.label}</FlowNodeContent>
      <FlowHandle type="source" side="right" />
    </FlowNode>
  );
}

const NODE_TYPES = { step: StepNode };
const NODES: Node[] = Array.from({ length: COLUMNS * ROWS }, (_, index) => ({
  id: `n${index}`,
  type: 'step',
  position: { x: (index % COLUMNS) * GAP_X, y: Math.floor(index / COLUMNS) * GAP_Y },
  data: { label: `step_${index + 1}` },
}));
const EDGES: Edge[] = NODES.filter((_, index) => index % COLUMNS !== COLUMNS - 1).map((node, index) => ({
  id: `e${index}`,
  source: node.id,
  target: `n${Number(node.id.slice(1)) + 1}`,
}));

export function FlowMiniMapDemo() {
  return (
    <FlowDemo className="h-80" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} fitViewOptions={{ maxZoom: 1.2, minZoom: 1.2, nodes: [{ id: 'n0' }] }}>
      <FlowMiniMap position="bottom-right" />
    </FlowDemo>
  );
}
