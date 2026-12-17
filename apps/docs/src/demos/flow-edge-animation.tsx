'use client';

import { FLOW_ANIMATIONS, FlowEdge, FlowEdgeLabel, FlowHandle, FlowNode, FlowNodeContent, type FlowEdgeStyle } from '@splitscale/ferrite-flow';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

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

function AnimatedEdge({ data, ...props }: EdgeProps<Edge<FlowEdgeStyle>>) {
  return (
    <FlowEdge {...props} animation={data?.animation} intent="primary" direction="forward">
      <FlowEdgeLabel>{data?.animation}</FlowEdgeLabel>
    </FlowEdge>
  );
}

const NODE_TYPES = { end: EndNode };
const EDGE_TYPES = { animated: AnimatedEdge };
const NODES: Node<{ label: string }>[] = FLOW_ANIMATIONS.flatMap((animation, row) => [
  { id: `${animation}-a`, type: 'end', position: { x: 0, y: row * ROW_GAP }, data: { label: 'Source' } },
  { id: `${animation}-b`, type: 'end', position: { x: TARGET_X, y: row * ROW_GAP }, data: { label: 'Target' } },
]);
const EDGES: Edge<FlowEdgeStyle>[] = FLOW_ANIMATIONS.map((animation) => ({
  id: animation,
  type: 'animated',
  source: `${animation}-a`,
  target: `${animation}-b`,
  data: { animation },
}));

export function FlowEdgeAnimation() {
  return <FlowDemo className="h-56" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} />;
}
