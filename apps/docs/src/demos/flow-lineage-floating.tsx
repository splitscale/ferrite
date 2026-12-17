'use client';

import {
  FlowFloatingEdge,
  FlowNode,
  FlowNodeHandles,
  FlowNodeTitle,
  type FlowEdgeStyle,
  type FlowNodeProps,
} from '@splitscale/ferrite-flow';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

type Kind = 'dataset' | 'transform';
type LineageData = { label: string; kind: Kind };

const INTENTS: Record<Kind, NonNullable<FlowNodeProps['intent']>> = { dataset: 'primary', transform: 'success' };
const COLUMN_GAP = 200;
const ROW_GAP = 72;
const LINEAGE_EDGE_STYLE = { direction: 'forward', animation: 'dot' } as const satisfies FlowEdgeStyle;

const STEPS: ReadonlyArray<{ id: string; kind: Kind; column: number; row: number; from?: readonly string[] }> = [
  { id: 'raw/orders', kind: 'dataset', column: 0, row: 0 },
  { id: 'raw/customers', kind: 'dataset', column: 2, row: 0 },
  { id: 'clean orders', kind: 'transform', column: 0, row: 1, from: ['raw/orders'] },
  { id: 'clean customers', kind: 'transform', column: 2, row: 1, from: ['raw/customers'] },
  { id: 'clean/orders', kind: 'dataset', column: 0, row: 2, from: ['clean orders'] },
  { id: 'clean/customers', kind: 'dataset', column: 2, row: 2, from: ['clean customers'] },
  { id: 'join orders', kind: 'transform', column: 1, row: 3, from: ['clean/orders', 'clean/customers'] },
  { id: 'orders/enriched', kind: 'dataset', column: 1, row: 4, from: ['join orders'] },
  { id: 'aggregate', kind: 'transform', column: 1, row: 5, from: ['orders/enriched'] },
  { id: 'Order summary', kind: 'dataset', column: 1, row: 6, from: ['aggregate'] },
];

const NODES: Node<LineageData>[] = STEPS.map(({ id, kind, column, row }) => ({
  id,
  type: 'lineage',
  position: { x: column * COLUMN_GAP, y: row * ROW_GAP },
  data: { label: id, kind },
}));

const EDGES: Edge<FlowEdgeStyle>[] = STEPS.flatMap(({ id, from = [] }) =>
  from.map((source) => ({ id: `${source}-${id}`, type: 'floating', source, target: id, data: LINEAGE_EDGE_STYLE })),
);

function LineageNode({ data, selected }: NodeProps<Node<LineageData>>) {
  return (
    <FlowNode variant="solid" size="compact" intent={INTENTS[data.kind]} selected={selected} className="w-36">
      <FlowNodeHandles />
      <FlowNodeTitle className="flex-1 px-0.5 text-center">{data.label}</FlowNodeTitle>
    </FlowNode>
  );
}

function LineageEdge({ data, ...props }: EdgeProps<Edge<FlowEdgeStyle>>) {
  return <FlowFloatingEdge {...props} {...data} />;
}

const NODE_TYPES = { lineage: LineageNode };
const EDGE_TYPES = { floating: LineageEdge };

export function FlowLineageFloating() {
  return (
    <FlowDemo
      className="h-[520px]"
      defaultNodes={NODES}
      defaultEdges={EDGES}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
    />
  );
}
