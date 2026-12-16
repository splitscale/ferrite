'use client';

import { FlowHandle, FlowNode, FlowNodeContent } from '@splitscale/ferrite-blocks';
import type { Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const OFFSETS = ['25%', '50%', '75%'] as const;
const INTENTS = ['primary', 'success', 'warning', 'danger'] as const;

function EverySideNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected}>
      {SIDES.map((side) => (
        <FlowHandle key={side} type="source" side={side} id={side} />
      ))}
      <FlowNodeContent>Every side</FlowNodeContent>
    </FlowNode>
  );
}

function ManyNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected}>
      {OFFSETS.map((left) => (
        <FlowHandle key={left} type="target" side="top" id={left} shape="circle" style={{ left }} />
      ))}
      <FlowNodeContent>Many on one side</FlowNodeContent>
    </FlowNode>
  );
}

function ColorNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected}>
      {INTENTS.map((intent, index) => (
        <FlowHandle key={intent} type="source" side="bottom" id={intent} intent={intent} style={{ left: `${(index + 1) * 20}%` }} />
      ))}
      <FlowNodeContent>Colors</FlowNodeContent>
    </FlowNode>
  );
}

const NODE_TYPES = { every: EverySideNode, many: ManyNode, color: ColorNode };
const NODES: Node[] = [
  { id: 'every', type: 'every', position: { x: 0, y: 0 }, data: {} },
  { id: 'many', type: 'many', position: { x: 224, y: 0 }, data: {} },
  { id: 'color', type: 'color', position: { x: 448, y: 0 }, data: {} },
];

export function FlowHandles() {
  return <FlowDemo className="h-56" defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
