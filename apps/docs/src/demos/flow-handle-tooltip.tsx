'use client';

import { Tooltip, TooltipTrigger } from '@splitscale/ferrite';
import {
  FlowHandle,
  FlowHandleLabel,
  FlowHandleTooltipContent,
  FlowHandleTooltipDescription,
  FlowHandleTooltipHeader,
  FlowHandleTooltipKind,
  FlowHandleTooltipTitle,
  FlowHandleTooltipType,
  FlowNode,
  FlowNodeContent,
  type FlowSide,
} from '@splitscale/ferrite-flow';
import type { HandleType, Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

type Port = {
  readonly id: string;
  readonly type: HandleType;
  readonly side: FlowSide;
  readonly top: string;
  readonly dataType: string;
  readonly description: string;
};

const PORTS: readonly Port[] = [
  { id: 'orders', type: 'target', side: 'left', top: '35%', dataType: 'Table<Order>', description: 'Every order appears in the output.' },
  { id: 'customers', type: 'target', side: 'left', top: '65%', dataType: 'Table<Customer>', description: 'Matched to orders on customer_id.' },
  { id: 'joined', type: 'source', side: 'right', top: '50%', dataType: 'Table<Order & Customer>', description: 'One row for each order, with its customer.' },
];

function PortHandle({ port }: { port: Port }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <FlowHandle type={port.type} side={port.side} id={port.id} style={{ top: port.top }}>
            <FlowHandleLabel>{port.id}</FlowHandleLabel>
          </FlowHandle>
        }
      />
      <FlowHandleTooltipContent side={port.side}>
        <FlowHandleTooltipHeader>
          <FlowHandleTooltipTitle>{port.id}</FlowHandleTooltipTitle>
          <FlowHandleTooltipKind type={port.type} />
        </FlowHandleTooltipHeader>
        <FlowHandleTooltipType>{port.dataType}</FlowHandleTooltipType>
        <FlowHandleTooltipDescription>{port.description}</FlowHandleTooltipDescription>
      </FlowHandleTooltipContent>
    </Tooltip>
  );
}

function JoinNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="w-56">
      {PORTS.map((port) => (
        <PortHandle key={port.id} port={port} />
      ))}
      <FlowNodeContent className="py-8 text-center font-medium">Join</FlowNodeContent>
    </FlowNode>
  );
}

const NODE_TYPES = { join: JoinNode };
const NODES: Node[] = [{ id: 'join', type: 'join', position: { x: 0, y: 0 }, data: {} }];

export function FlowHandleTooltip() {
  return <FlowDemo className="h-56" defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
