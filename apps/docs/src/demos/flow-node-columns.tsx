'use client';

import {
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeRow,
  FlowNodeRowIcon,
  FlowNodeRowLabel,
  FlowNodeRowMeta,
  FlowNodeRows,
  FlowNodeTitle,
} from '@splitscale/ferrite-flow';
import type { Node, NodeProps } from '@xyflow/react';
import { Asterisk, KeyRound, Link2, Table2 } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

const PROPERTIES = [
  { name: 'flight_id', type: 'string', icon: KeyRound },
  { name: 'airline', type: 'string', icon: Asterisk },
  { name: 'aircraft_id', type: 'string', icon: Link2 },
  { name: 'departs_at', type: 'timestamp', icon: null },
] as const;

function ObjectNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="w-60">
      <FlowNodeHeader>
        <FlowNodeIcon>
          <Table2 />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>Flight</FlowNodeTitle>
        </FlowNodeHeading>
      </FlowNodeHeader>
      <FlowNodeRows>
        {PROPERTIES.map(({ name, type, icon: Icon }) => (
          <FlowNodeRow key={name}>
            <FlowNodeRowIcon>{Icon ? <Icon /> : null}</FlowNodeRowIcon>
            <FlowNodeRowLabel>{name}</FlowNodeRowLabel>
            <FlowNodeRowMeta>{type}</FlowNodeRowMeta>
            <FlowHandle type="source" side="right" id={name} />
          </FlowNodeRow>
        ))}
      </FlowNodeRows>
    </FlowNode>
  );
}

const NODE_TYPES = { object: ObjectNode };
const NODES: Node[] = [{ id: 'flight', type: 'object', position: { x: 0, y: 0 }, data: {} }];

export function FlowNodeColumns() {
  return <FlowDemo className="h-60" defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
