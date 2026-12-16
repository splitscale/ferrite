'use client';

import { Button } from '@splitscale/ferrite';
import { ActionNode, ApprovalNode, ConditionNode, TriggerNode } from '@splitscale/ferrite-blocks';
import { Panel } from '@xyflow/react';
import { RotateCcw } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';
import { useInvoiceWorkflow } from '@/hooks/use-invoice-workflow';

const NODE_TYPES = { trigger: TriggerNode, action: ActionNode, condition: ConditionNode, approval: ApprovalNode };

export function FlowWorkflow() {
  const { restart, ...flow } = useInvoiceWorkflow();

  return (
    <FlowDemo className="h-96" nodeTypes={NODE_TYPES} {...flow}>
      <Panel position="top-right">
        <Button variant="outline" size="sm" onClick={restart}>
          <RotateCcw />
          Run again
        </Button>
      </Panel>
    </FlowDemo>
  );
}
