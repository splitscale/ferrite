'use client';

import { Button } from '@splitscale/ferrite';
import {
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeTitle,
  FlowNodeToolbar,
  FlowToolbar,
  FlowToolbarButton,
  FlowToolbarGroup,
  FlowToolbarSeparator,
} from '@splitscale/ferrite-flow';
import { Panel, Position, type Edge, type Node, type NodeProps } from '@xyflow/react';
import { Copy, Database, Eraser, Move, MousePointer2, Network, Pencil, Redo2, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { FlowDemo } from '@/components/flow-demo';

const TOOLS = [
  { id: 'move', label: 'Move', icon: Move },
  { id: 'select', label: 'Select', icon: MousePointer2 },
] as const;

function DatasetNode({ data, selected }: NodeProps<Node<{ label: string }>>) {
  return (
    <FlowNode selected={selected}>
      <FlowNodeToolbar position={Position.Top}>
        <Button variant="ghost" size="icon-sm" aria-label="Rename">
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Duplicate">
          <Copy />
        </Button>
        <Button variant="ghost" size="icon-sm" intent="danger" aria-label="Delete">
          <Trash2 />
        </Button>
      </FlowNodeToolbar>
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <Database />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>{data.label}</FlowNodeTitle>
        </FlowNodeHeading>
        <FlowHandle type="source" side="right" />
      </FlowNodeHeader>
    </FlowNode>
  );
}

const NODE_TYPES = { dataset: DatasetNode };
const NODES: Node[] = [
  { id: 'raw', type: 'dataset', position: { x: 0, y: 40 }, data: { label: 'raw/orders' } },
  { id: 'clean', type: 'dataset', position: { x: 240, y: 40 }, selected: true, data: { label: 'clean/orders' } },
];
const EDGES: Edge[] = [{ id: 'raw-clean', source: 'raw', target: 'clean' }];

export function FlowToolbarDemo() {
  const [tool, setTool] = useState<string>('move');
  return (
    <FlowDemo className="h-80" defaultNodes={NODES} defaultEdges={EDGES} nodeTypes={NODE_TYPES}>
      <Panel position="top-left">
        <FlowToolbar aria-label="Canvas tools">
          <FlowToolbarGroup>
            {TOOLS.map(({ id, label, icon: Icon }) => (
              <FlowToolbarButton key={id} label={label} active={tool === id} aria-pressed={tool === id} onClick={() => setTool(id)}>
                <Icon />
              </FlowToolbarButton>
            ))}
          </FlowToolbarGroup>
          <FlowToolbarSeparator />
          <FlowToolbarGroup>
            <FlowToolbarButton label="Layout">
              <Network />
            </FlowToolbarButton>
            <FlowToolbarButton label="Undo">
              <Undo2 />
            </FlowToolbarButton>
            <FlowToolbarButton label="Redo" disabled>
              <Redo2 />
            </FlowToolbarButton>
            <FlowToolbarButton label="Clean">
              <Eraser />
            </FlowToolbarButton>
          </FlowToolbarGroup>
        </FlowToolbar>
      </Panel>
    </FlowDemo>
  );
}
