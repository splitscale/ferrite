'use client';

import { FlowEdge, FlowEdgeLabel, FlowHandle, FlowNode, FlowNodeContent, type FlowEdgeStyle } from '@splitscale/ferrite-flow';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const DIRECTIONS = ['none', 'forward', 'backward', 'both'] as const;
const ROW_GAP = 56;
const TARGET_X = 360;

function EndNode({ data, selected }: NodeProps<Node<{ label: string }>>) {
  return (
    <FlowNode selected={selected} size="compact">
      <FlowHandle type="target" side="left" />
      <FlowNodeContent>{data.label}</FlowNodeContent>
      <FlowHandle type="source" side="right" />
    </FlowNode>
  );
}

function DirectionEdge({ data, ...props }: EdgeProps<Edge<FlowEdgeStyle>>) {
  return (
    <FlowEdge {...props} direction={data?.direction}>
      <FlowEdgeLabel>{data?.direction}</FlowEdgeLabel>
    </FlowEdge>
  );
}

const NODE_TYPES = { end: EndNode };
const EDGE_TYPES = { direction: DirectionEdge };
const NODES: Node<{ label: string }>[] = DIRECTIONS.flatMap((direction, row) => [
  { id: `${direction}-a`, type: 'end', position: { x: 0, y: row * ROW_GAP }, data: { label: 'Source' } },
  { id: `${direction}-b`, type: 'end', position: { x: TARGET_X, y: row * ROW_GAP }, data: { label: 'Target' } },
]);
const EDGES: Edge<FlowEdgeStyle>[] = DIRECTIONS.map((direction) => ({
  id: direction,
  type: 'direction',
  source: `${direction}-a`,
  target: `${direction}-b`,
  data: { direction },
}));

export function FlowEdgeDirection() {
  return <FlowDemo className="h-72" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} />;
}
