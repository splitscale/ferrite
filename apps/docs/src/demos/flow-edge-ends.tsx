'use client';

import {
  FlowEdge,
  FlowEdgeLabel,
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeTitle,
} from '@splitscale/ferrite-flow';
import type { Edge, EdgeProps, Node, NodeProps } from '@xyflow/react';
import { Building2, DoorOpen, Layers } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

const ICONS = { building: Building2, floor: Layers, room: DoorOpen } as const;
type ObjectData = { label: string; icon: keyof typeof ICONS };
type LinkData = { from: string; to: string; name: string };

function ObjectNode({ data, selected }: NodeProps<Node<ObjectData>>) {
  const Icon = ICONS[data.icon];
  return (
    <FlowNode selected={selected} className="min-w-36">
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <Icon />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>{data.label}</FlowNodeTitle>
        </FlowNodeHeading>
        <FlowHandle type="source" side="right" />
      </FlowNodeHeader>
    </FlowNode>
  );
}

function LinkEdge({ data, ...props }: EdgeProps<Edge<LinkData>>) {
  return (
    <FlowEdge {...props} path="smooth" startLabel={data?.from} endLabel={data?.to}>
      <FlowEdgeLabel>{data?.name}</FlowEdgeLabel>
    </FlowEdge>
  );
}

const NODE_TYPES = { object: ObjectNode };
const EDGE_TYPES = { link: LinkEdge };
const NODES: Node<ObjectData>[] = [
  { id: 'building', type: 'object', position: { x: 0, y: 0 }, data: { label: 'Building', icon: 'building' } },
  { id: 'floor', type: 'object', position: { x: 320, y: 0 }, data: { label: 'Floor', icon: 'floor' } },
  { id: 'room', type: 'object', position: { x: 640, y: 0 }, data: { label: 'Room', icon: 'room' } },
];
const EDGES: Edge<LinkData>[] = [
  { id: 'building-floor', type: 'link', source: 'building', target: 'floor', data: { from: '1', to: 'many', name: 'has floors' } },
  { id: 'floor-room', type: 'link', source: 'floor', target: 'room', data: { from: '1', to: 'many', name: 'has rooms' } },
];

export function FlowEdgeEnds() {
  return <FlowDemo className="h-48" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} />;
}
