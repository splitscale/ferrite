'use client';

import { TableNode, type TableNodeType } from '@splitscale/ferrite-blocks';
import type { Edge } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const NODE_TYPES = { table: TableNode };

const NODES: TableNodeType[] = [
  {
    id: 'orders',
    type: 'table',
    position: { x: 0, y: 0 },
    data: {
      name: 'orders',
      schema: 'sales',
      rowCount: '1.2M',
      columns: [
        { name: 'id', type: 'uuid', key: 'primary' },
        { name: 'customer_id', type: 'uuid', key: 'foreign' },
        { name: 'total', type: 'numeric' },
        { name: 'placed_at', type: 'timestamptz' },
      ],
    },
  },
  {
    id: 'customers',
    type: 'table',
    position: { x: 336, y: 40 },
    data: {
      name: 'customers',
      schema: 'crm',
      rowCount: '84K',
      columns: [
        { name: 'id', type: 'uuid', key: 'primary' },
        { name: 'name', type: 'text' },
        { name: 'region', type: 'text' },
      ],
    },
  },
];

const EDGES: Edge[] = [
  { id: 'order-customer', source: 'orders', sourceHandle: 'customer_id', target: 'customers', targetHandle: 'id', type: 'smoothstep' },
];

export function FlowTableNode() {
  return <FlowDemo className="h-64" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES} />;
}
