'use client';

import { Command, CommandEmpty, CommandInput, CommandItem, CommandList, ContextMenu, ContextMenuTrigger } from '@splitscale/ferrite';
import { FlowCanvas, FlowHandle, FlowNode, FlowNodeContent, useFlowContextMenu, useFlowEdges } from '@splitscale/ferrite-flow';
import { Panel, ReactFlowProvider, useNodesState, useReactFlow, type Node, type NodeProps } from '@xyflow/react';
import { FlowConnectionMenu } from '@/components/flow-connection-menu';

const COLUMNS = 5;
const GAP_X = 200;
const GAP_Y = 64;
const FOCUS_DURATION_MS = 300;
const TABLES = ['orders', 'customers', 'invoices', 'payments', 'shipments', 'returns', 'products', 'suppliers', 'stock', 'regions'];

function TableNode({ data, selected }: NodeProps<Node<{ label: string }>>) {
  return (
    <FlowNode selected={selected} className="min-w-32">
      <FlowHandle type="target" side="left" />
      <FlowNodeContent className="py-1.5 font-mono text-body-sm">{data.label}</FlowNodeContent>
      <FlowHandle type="source" side="right" />
    </FlowNode>
  );
}

const NODE_TYPES = { table: TableNode };
const INITIAL: Node<{ label: string }>[] = TABLES.map((label, index) => ({
  id: label,
  type: 'table',
  position: { x: (index % COLUMNS) * GAP_X, y: Math.floor(index / COLUMNS) * GAP_Y },
  data: { label },
}));

function SearchCanvas() {
  const [nodes, , onNodesChange] = useNodesState(INITIAL);
  const { fitView, setNodes } = useReactFlow();
  const [edges, , connections] = useFlowEdges([]);
  const [target, menu] = useFlowContextMenu();

  const focus = (id: string) => {
    setNodes((current) => current.map((node) => ({ ...node, selected: node.id === id })));
    fitView({ nodes: [{ id }], duration: FOCUS_DURATION_MS, maxZoom: 1.5 });
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger className="h-80 w-full overflow-hidden rounded-md border border-border">
          <FlowCanvas nodes={nodes} edges={edges} onNodesChange={onNodesChange} {...connections} {...menu} nodeTypes={NODE_TYPES} zoomOnScroll={false} preventScrolling={false}>
            <Panel position="top-right">
              <Command items={TABLES} className="w-52 rounded-md border border-border-strong shadow-md">
                <CommandInput placeholder="Find a table" />
                <CommandList className="max-h-40">
                  {(table: string) => (
                    <CommandItem key={table} value={table} onClick={() => focus(table)}>
                      {table}
                    </CommandItem>
                  )}
                </CommandList>
                <CommandEmpty>No tables found</CommandEmpty>
              </Command>
            </Panel>
          </FlowCanvas>
      </ContextMenuTrigger>
      <FlowConnectionMenu target={target} />
    </ContextMenu>
  );
}

export function FlowSearch() {
  return (
    <ReactFlowProvider>
      <SearchCanvas />
    </ReactFlowProvider>
  );
}
