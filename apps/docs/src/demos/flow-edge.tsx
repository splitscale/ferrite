'use client';

import { FlowEdge, FlowEdgeLabel, FlowHandle, FlowNode, FlowNodeContent, type FlowEdgeProps } from '@splitscale/ferrite-blocks';
import { MarkerType, type Edge, type EdgeProps, type Node, type NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

type EdgeLook = Pick<FlowEdgeProps, 'path' | 'line' | 'intent'>;
type LookEdge = Edge<EdgeLook & { label: string }>;

const LOOKS: ReadonlyArray<EdgeLook & { label: string }> = [
  { label: 'curve', path: 'curve' },
  { label: 'straight, dotted', path: 'straight', line: 'dotted' },
  { label: 'step, dashed', path: 'step', line: 'dashed', intent: 'warning' },
  { label: 'smooth', path: 'smooth', intent: 'success' },
];

const ROW_GAP = 72;
const TARGET_X = 448;
const TARGET_DROP = 24;

function PointNode({ selected, data }: NodeProps<Node<{ side: 'left' | 'right' }>>) {
  return (
    <FlowNode selected={selected} className="min-w-16">
      <FlowHandle type={data.side === 'right' ? 'source' : 'target'} side={data.side} />
      <FlowNodeContent className="py-1 text-center text-body-sm">{data.side === 'right' ? 'From' : 'To'}</FlowNodeContent>
    </FlowNode>
  );
}

function StyledEdge({ data, ...props }: EdgeProps<LookEdge>) {
  const { label, ...look } = data ?? { label: '' };
  return (
    <FlowEdge {...props} {...look}>
      <FlowEdgeLabel>{label}</FlowEdgeLabel>
    </FlowEdge>
  );
}

const NODE_TYPES = { point: PointNode };
const EDGE_TYPES = { styled: StyledEdge };

const NODES = LOOKS.flatMap((look, index) => [
  { id: `from-${look.path}`, type: 'point', position: { x: 0, y: index * ROW_GAP }, data: { side: 'right' as const } },
  { id: `to-${look.path}`, type: 'point', position: { x: TARGET_X, y: index * ROW_GAP + TARGET_DROP }, data: { side: 'left' as const } },
]);

const EDGES: LookEdge[] = LOOKS.map((look) => ({
  id: `edge-${look.path}`,
  type: 'styled',
  source: `from-${look.path}`,
  target: `to-${look.path}`,
  markerEnd: { type: MarkerType.ArrowClosed },
  data: look,
}));

export function FlowEdges() {
  return <FlowDemo className="h-96" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} />;
}
