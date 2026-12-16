'use client';

import { ConditionNode, type ConditionNodeType } from '@splitscale/ferrite-blocks';
import { FlowDemo } from '@/components/flow-demo';

const NODE_TYPES = { condition: ConditionNode };

const NODES: ConditionNodeType[] = [
  {
    id: 'limit',
    type: 'condition',
    position: { x: 0, y: 0 },
    data: {
      label: 'Order size',
      branches: [
        { id: 'small', label: 'Small', expression: 'total < 1,000' },
        { id: 'medium', label: 'Medium', expression: 'total < 10,000' },
        { id: 'large', label: 'Large', expression: 'otherwise' },
      ],
      matchedBranchId: 'medium',
    },
  },
];

export function FlowConditionNode() {
  return <FlowDemo className="h-56" defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
