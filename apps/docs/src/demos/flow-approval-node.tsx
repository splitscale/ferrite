'use client';

import { ApprovalNode, type ApprovalDecision, type ApprovalNodeType } from '@splitscale/ferrite-blocks';
import { useMemo, useState } from 'react';
import { FlowDemo } from '@/components/flow-demo';

const NODE_TYPES = { approval: ApprovalNode };

export function FlowApprovalNode() {
  const [decision, setDecision] = useState<ApprovalDecision>();
  const nodes = useMemo<ApprovalNodeType[]>(
    () => [
      {
        id: 'live',
        type: 'approval',
        position: { x: 0, y: 0 },
        data: {
          label: 'Approve refund',
          assignee: 'Tomas Ruiz, Support',
          description: '$240.00 for order 10482',
          due: 'tomorrow, 12:00',
          decision,
          onDecide: setDecision,
        },
      },
      {
        id: 'done',
        type: 'approval',
        position: { x: 304, y: 0 },
        data: { label: 'Approve vendor', assignee: 'Priya Nair, Legal', description: 'Northwind Supply', decision: 'rejected' },
      },
    ],
    [decision],
  );

  return <FlowDemo className="h-64" nodes={nodes} nodeTypes={NODE_TYPES} nodesDraggable={false} />;
}
