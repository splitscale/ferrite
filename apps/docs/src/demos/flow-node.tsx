'use client';

import { Badge, Button } from '@splitscale/ferrite';
import {
  FlowHandle,
  FlowNode,
  FlowNodeAction,
  FlowNodeContent,
  FlowNodeDescription,
  FlowNodeFooter,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeRow,
  FlowNodeRows,
  FlowNodeTitle,
} from '@splitscale/ferrite-blocks';
import type { Node, NodeProps } from '@xyflow/react';
import { Boxes } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

function InventoryNode({ selected }: NodeProps) {
  return (
    <FlowNode selected={selected} className="w-64">
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <Boxes />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>Inventory</FlowNodeTitle>
          <FlowNodeDescription>Warehouse 04</FlowNodeDescription>
        </FlowNodeHeading>
        <FlowNodeAction>
          <Badge variant="ghost" intent="warning">Low</Badge>
        </FlowNodeAction>
      </FlowNodeHeader>
      <FlowNodeContent className="text-body-sm">12 items are below their reorder point.</FlowNodeContent>
      <FlowNodeRows>
        <FlowNodeRow>
          In stock
          <FlowHandle type="source" side="right" id="in-stock" />
        </FlowNodeRow>
        <FlowNodeRow>
          To reorder
          <FlowHandle type="source" side="right" id="reorder" intent="warning" />
        </FlowNodeRow>
      </FlowNodeRows>
      <FlowNodeFooter>
        <Button size="sm" variant="outline">
          View items
        </Button>
      </FlowNodeFooter>
    </FlowNode>
  );
}

const NODE_TYPES = { inventory: InventoryNode };
const NODES: Node[] = [{ id: 'inventory', type: 'inventory', position: { x: 0, y: 0 }, data: {} }];

export function FlowNodeParts() {
  return <FlowDemo defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
