'use client';

import { ActionNode, type ActionNodeType, type FlowStatus } from '@splitscale/ferrite-blocks';
import { FlowDemo } from '@/components/flow-demo';

const NODE_TYPES = { action: ActionNode };
const STATUSES: readonly FlowStatus[] = ['idle', 'running', 'success', 'warning', 'error'];
const COLUMNS = 3;

const NODES: ActionNodeType[] = STATUSES.map((status, index) => ({
  id: status,
  type: 'action',
  position: { x: (index % COLUMNS) * 288, y: Math.floor(index / COLUMNS) * 128 },
  data: {
    label: 'Sync inventory',
    description: 'Warehouse 04',
    status,
    metrics: [{ label: 'Rows', value: status === 'idle' ? '–' : '48,213' }],
  },
}));

export function FlowActionNode() {
  return <FlowDemo defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
