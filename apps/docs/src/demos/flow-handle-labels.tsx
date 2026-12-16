'use client';

import { FlowHandle, FlowHandleLabel, FlowNode, FlowNodeContent } from '@splitscale/ferrite-flow';
import type { Node, NodeProps } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const INPUTS = ['image', 'mask'] as const;
const INPUT_GAP_PERCENT = 30;

function BlendNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="w-48">
      {INPUTS.map((input, index) => (
        <FlowHandle key={input} type="target" side="left" id={input} style={{ top: `${(index + 1) * INPUT_GAP_PERCENT + 5}%` }}>
          <FlowHandleLabel>{input}</FlowHandleLabel>
        </FlowHandle>
      ))}
      <FlowNodeContent className="py-6 text-center font-medium">Blend</FlowNodeContent>
      <FlowHandle type="source" side="right">
        <FlowHandleLabel>result</FlowHandleLabel>
      </FlowHandle>
    </FlowNode>
  );
}

const NODE_TYPES = { blend: BlendNode };
const NODES: Node[] = [{ id: 'blend', type: 'blend', position: { x: 0, y: 0 }, data: {} }];

export function FlowHandleLabels() {
  return <FlowDemo className="h-48" defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
