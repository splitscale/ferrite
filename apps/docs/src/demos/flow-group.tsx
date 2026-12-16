'use client';

import {
  FlowGroup,
  FlowGroupHeader,
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeResizer,
  FlowNodeTitle,
} from '@splitscale/ferrite-flow';
import type { Node, NodeProps } from '@xyflow/react';
import { Building2, DoorOpen, Layers } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

type GroupData = { label: string; intent?: 'primary' | 'none' };

function FloorNode({ data, selected }: NodeProps<Node<GroupData>>) {
  return (
    <FlowGroup selected={selected} intent={data.intent}>
      <FlowNodeResizer isVisible={selected} minWidth={160} minHeight={96} />
      <FlowGroupHeader>
        {data.intent === 'primary' ? <Building2 /> : <Layers />}
        {data.label}
      </FlowGroupHeader>
    </FlowGroup>
  );
}

function RoomNode({ data, selected }: NodeProps<Node<GroupData>>) {
  return (
    <FlowNode selected={selected} className="min-w-32">
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <DoorOpen />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>{data.label}</FlowNodeTitle>
        </FlowNodeHeading>
        <FlowHandle type="source" side="right" />
      </FlowNodeHeader>
    </FlowNode>
  );
}

const NODE_TYPES = { floor: FloorNode, room: RoomNode };
const NODES: Node[] = [
  { id: 'building', type: 'floor', position: { x: 0, y: 0 }, style: { width: 560, height: 232 }, data: { label: 'Building A', intent: 'primary' } },
  { id: 'floor-1', type: 'floor', parentId: 'building', extent: 'parent', position: { x: 16, y: 40 }, style: { width: 256, height: 176 }, data: { label: 'Floor 1' } },
  { id: 'floor-2', type: 'floor', parentId: 'building', extent: 'parent', position: { x: 288, y: 40 }, style: { width: 256, height: 176 }, data: { label: 'Floor 2' } },
  { id: 'lobby', type: 'room', parentId: 'floor-1', extent: 'parent', position: { x: 16, y: 48 }, data: { label: 'Lobby' } },
  { id: 'lab', type: 'room', parentId: 'floor-2', extent: 'parent', position: { x: 16, y: 48 }, data: { label: 'Lab 204' } },
];
const EDGES = [{ id: 'lobby-lab', source: 'lobby', target: 'lab' }];

export function FlowGroupDemo() {
  return <FlowDemo className="h-80" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} />;
}
