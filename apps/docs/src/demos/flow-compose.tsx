'use client';

import { Badge, Button, Progress } from '@splitscale/ferrite';
import {
  FlowEdge,
  FlowEdgeLabel,
  FlowHandle,
  FlowNode,
  FlowNodeAction,
  FlowNodeContent,
  FlowNodeDescription,
  FlowNodeFooter,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeRow,
  FlowNodeRows,
  FlowNodeTitle,
} from '@splitscale/ferrite-blocks';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { Database, Merge, Truck } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

const FIELDS = ['order_id', 'customer', 'total'] as const;

function SourceNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader>
        <FlowNodeIcon>
          <Database />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>Orders</FlowNodeTitle>
          <FlowNodeDescription>warehouse.sales</FlowNodeDescription>
        </FlowNodeHeading>
        <FlowNodeAction>
          <Badge variant="ghost" intent="success">Live</Badge>
        </FlowNodeAction>
      </FlowNodeHeader>
      <FlowNodeRows>
        {FIELDS.map((field) => (
          <FlowNodeRow key={field} className="font-mono text-2xs">
            {field}
            <FlowHandle type="source" side="right" id={field} />
          </FlowNodeRow>
        ))}
      </FlowNodeRows>
    </FlowNode>
  );
}

function JoinNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="min-w-0 rounded-full">
      <FlowHandle type="target" side="left" id="left" shape="circle" />
      <FlowHandle type="target" side="top" id="top" shape="circle" />
      <FlowNodeHeader className="px-2">
        <FlowNodeIcon className="rounded-full">
          <Merge />
        </FlowNodeIcon>
      </FlowNodeHeader>
      <FlowHandle type="source" side="right" id="right" shape="circle" />
      <FlowHandle type="source" side="bottom" id="bottom" shape="circle" />
    </FlowNode>
  );
}

function ShipmentNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="w-56">
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <Truck />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>Shipment 4471</FlowNodeTitle>
          <FlowNodeDescription>Osaka to Kyoto</FlowNodeDescription>
        </FlowNodeHeading>
      </FlowNodeHeader>
      <FlowNodeContent>
        <Progress value={64} intent="primary" aria-label="Shipment progress" />
      </FlowNodeContent>
      <FlowNodeFooter>
        <Button size="sm" variant="outline" className="flex-1">
          Track
        </Button>
      </FlowNodeFooter>
    </FlowNode>
  );
}

function NoteNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected}>
      <FlowHandle type="target" side="top" />
      <FlowNodeContent className="text-body-sm text-fg-muted">Anything can go in here.</FlowNodeContent>
    </FlowNode>
  );
}

function LabeledEdge(props: EdgeProps) {
  return (
    <FlowEdge {...props} path="smooth" intent="primary">
      <FlowEdgeLabel>2.4k rows</FlowEdgeLabel>
    </FlowEdge>
  );
}

function DashedEdge(props: EdgeProps) {
  return <FlowEdge {...props} path="step" line="dashed" />;
}

function CurvedEdge(props: EdgeProps) {
  return <FlowEdge {...props} />;
}

const NODE_TYPES = { source: SourceNode, join: JoinNode, shipment: ShipmentNode, note: NoteNode };
const EDGE_TYPES = { curved: CurvedEdge, labeled: LabeledEdge, dashed: DashedEdge };

const NODES: Node[] = [
  { id: 'orders', type: 'source', position: { x: 0, y: 24 }, data: {} },
  { id: 'join', type: 'join', position: { x: 304, y: 88 }, data: {} },
  { id: 'shipment', type: 'shipment', position: { x: 504, y: 0 }, data: {} },
  { id: 'note', type: 'note', position: { x: 248, y: 216 }, data: {} },
];

const EDGES: Edge[] = [
  { id: 'id-join', type: 'curved', source: 'orders', sourceHandle: 'order_id', target: 'join', targetHandle: 'top' },
  { id: 'customer-join', type: 'curved', source: 'orders', sourceHandle: 'customer', target: 'join', targetHandle: 'left' },
  { id: 'join-shipment', type: 'labeled', source: 'join', sourceHandle: 'right', target: 'shipment' },
  { id: 'join-note', type: 'dashed', source: 'join', sourceHandle: 'bottom', target: 'note' },
];

export function FlowCompose() {
  return (
    <FlowDemo className="h-96" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} />
  );
}
