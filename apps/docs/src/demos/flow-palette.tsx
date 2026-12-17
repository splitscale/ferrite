'use client';

import {
  ContextMenu,
  ContextMenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from '@splitscale/ferrite';
import {
  FLOW_ANCHOR_NODE_TYPES,
  FlowCanvas,
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeTitle,
  FlowPalette,
  FlowPaletteItem,
  useFlowConnections,
  useFlowContextMenu,
  useFlowDrop,
  type FlowDrop,
} from '@splitscale/ferrite-flow';
import { ReactFlowProvider, useNodesState, type Node, type NodeProps } from '@xyflow/react';
import { Filter, Merge, Upload } from 'lucide-react';
import { useCallback } from 'react';
import { FlowConnectionEdge } from '@/components/flow-connection-edge';
import { FlowConnectionMenu } from '@/components/flow-connection-menu';
import { NEW_EDGE } from '@/lib/constants/flow-demo';

const STEPS = { filter: { label: 'Filter', icon: Filter }, join: { label: 'Join', icon: Merge }, export: { label: 'Export', icon: Upload } } as const;
type StepType = keyof typeof STEPS;

function StepNode({ type, selected }: NodeProps) {
  const step = STEPS[type as StepType];
  const Icon = step.icon;
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon>
          <Icon />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>{step.label}</FlowNodeTitle>
        </FlowNodeHeading>
        <FlowHandle type="source" side="right" />
      </FlowNodeHeader>
    </FlowNode>
  );
}

const NODE_TYPES = { ...FLOW_ANCHOR_NODE_TYPES, filter: StepNode, join: StepNode, export: StepNode };
const EDGE_TYPES = { default: FlowConnectionEdge };
const INITIAL: Node[] = [{ id: 'filter-0', type: 'filter', position: { x: 0, y: 0 }, data: {} }];

function PaletteCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL);
  const addNode = useCallback(
    ({ type, position }: FlowDrop) =>
      setNodes((current) => [...current, { id: `${type}-${current.length}`, type, position, data: {} }]),
    [setNodes],
  );
  const drop = useFlowDrop(addNode);
  const [edges, , connections] = useFlowConnections([], { newEdge: NEW_EDGE });
  const [target, menu] = useFlowContextMenu();

  return (
    <SidebarProvider contained className="h-80 rounded-md border border-border">
      <Sidebar variant="floating" collapsible="header" className="h-auto w-44">
        <SidebarHeader className="flex-row items-center justify-between">
          <span className="px-2 font-medium">Steps</span>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="pt-0">
            <FlowPalette>
              {Object.entries(STEPS).map(([type, { label, icon: Icon }]) => (
                <FlowPaletteItem key={type} type={type}>
                  <Icon />
                  {label}
                </FlowPaletteItem>
              ))}
            </FlowPalette>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <ContextMenu>
        <ContextMenuTrigger className="size-full">
          <FlowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            {...connections}
            {...menu}
            edgeTypes={EDGE_TYPES}
            nodeTypes={NODE_TYPES}
            zoomOnScroll={false}
            preventScrolling={false}
            fitViewOptions={{ maxZoom: 1 }}
            {...drop}
          />
        </ContextMenuTrigger>
        <FlowConnectionMenu target={target} />
      </ContextMenu>
    </SidebarProvider>
  );
}

export function FlowPaletteDemo() {
  return (
    <ReactFlowProvider>
      <PaletteCanvas />
    </ReactFlowProvider>
  );
}
