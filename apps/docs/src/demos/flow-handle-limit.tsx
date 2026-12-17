'use client';

import { FlowHandle, FlowHandleLabel, FlowNode, FlowNodeContent } from '@splitscale/ferrite-flow';
import type { Edge, Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const SOURCES = ['a', 'b', 'c'] as const;
const SOURCE_GAP = 56;
const TARGET_X = 280;
const LIMITS = [
  { id: 'one', maxConnections: 1, top: '35%' },
  { id: 'three', maxConnections: 3, top: '65%' },
] as const;

function SourceNode({ data, selected }: NodeProps<Node<{ label: string }>>) {
  return (
    <FlowNode selected={selected} size="compact">
      <FlowNodeContent>{data.label}</FlowNodeContent>
      <FlowHandle type="source" side="right" />
    </FlowNode>
  );
}

function LimitNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="w-44">
      {LIMITS.map(({ id, maxConnections, top }) => (
        <FlowHandle key={id} type="target" side="left" id={id} maxConnections={maxConnections} style={{ top }}>
          <FlowHandleLabel>{`max ${maxConnections}`}</FlowHandleLabel>
        </FlowHandle>
      ))}
      <FlowNodeContent className="py-6 text-right font-medium">Limited</FlowNodeContent>
    </FlowNode>
  );
}

const NODE_TYPES = { source: SourceNode, limit: LimitNode };
const NODES: Node[] = [
  ...SOURCES.map((id, index) => ({ id, type: 'source', position: { x: 0, y: index * SOURCE_GAP }, data: { label: id.toUpperCase() } })),
  { id: 'limit', type: 'limit', position: { x: TARGET_X, y: SOURCE_GAP / 2 }, data: {} },
];
const EDGES: Edge[] = [
  { id: 'a-one', source: 'a', target: 'limit', targetHandle: 'one' },
  { id: 'b-three', source: 'b', target: 'limit', targetHandle: 'three' },
  { id: 'c-three', source: 'c', target: 'limit', targetHandle: 'three' },
];

export function FlowHandleLimit() {
  return <FlowDemo className="h-72" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} />;
}
