'use client';

import {
  FlowHandle,
  FlowNode,
  FlowNodeBadge,
  FlowNodeContent,
  FlowNodeExpand,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeStatus,
  FlowNodeTitle,
  type FlowNodeProps,
} from '@splitscale/ferrite-flow';
import type { Node, NodeProps } from '@xyflow/react';
import { Plus, Table2 } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

type PillData = { label: string; intent: FlowNodeProps['intent']; badge?: number };

function PillNode({ data, selected }: NodeProps<Node<PillData>>) {
  return (
    <FlowNode variant="solid" size="compact" intent={data.intent} selected={selected}>
      <FlowHandle type="target" side="left" />
      <FlowNodeExpand side="left" aria-label="Show upstream" />
      <FlowNodeTitle className="px-0.5">{data.label}</FlowNodeTitle>
      <FlowNodeExpand side="right" aria-label="Show downstream" />
      <FlowHandle type="source" side="right" />
      {data.badge ? <FlowNodeBadge>{data.badge}</FlowNodeBadge> : null}
    </FlowNode>
  );
}

function StatusNode({ selected }: NodeProps) {
  return (
    <FlowNode intent="primary" selected={selected}>
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <Table2 />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>Sync inventory</FlowNodeTitle>
        </FlowNodeHeading>
        <FlowNodeStatus status="running" />
        <FlowHandle type="source" side="right" />
      </FlowNodeHeader>
      <FlowNodeContent className="text-body-sm text-fg-muted">48,213 rows so far</FlowNodeContent>
    </FlowNode>
  );
}

function AddNode({ selected }: NodeProps) {
  return (
    <FlowNode variant="placeholder" selected={selected} className="min-w-32">
      <FlowHandle type="target" side="left" />
      <FlowNodeContent className="flex items-center justify-center gap-1.5 text-body-sm">
        <Plus className="size-3.5" />
        Add step
      </FlowNodeContent>
    </FlowNode>
  );
}

const NODE_TYPES = { pill: PillNode, status: StatusNode, add: AddNode };
const NODES: Node[] = [
  { id: 'raw', type: 'pill', position: { x: 0, y: 0 }, data: { label: 'raw/orders', intent: 'none' } },
  { id: 'clean', type: 'pill', position: { x: 0, y: 48 }, data: { label: 'clean/orders', intent: 'primary', badge: 2 } },
  { id: 'alerts', type: 'pill', position: { x: 0, y: 96 }, data: { label: 'stock_alerts', intent: 'danger' } },
  { id: 'sync', type: 'status', position: { x: 200, y: 24 }, data: {} },
  { id: 'add', type: 'add', position: { x: 448, y: 36 }, data: {} },
];
const EDGES = [
  { id: 'clean-sync', source: 'clean', target: 'sync' },
  { id: 'sync-add', source: 'sync', target: 'add', type: 'smoothstep', animated: true },
];

export function FlowNodeVariants() {
  return <FlowDemo className="h-64" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} />;
}
