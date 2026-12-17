'use client';

import {
  Input,
  Label,
  NativeSelect,
  NativeSelectOption,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  Switch,
  cn,
} from '@splitscale/ferrite';
import { FlowCanvas, useFlowEdges } from '@splitscale/ferrite-flow';
import { useNodesState } from '@xyflow/react';
import { useState } from 'react';
import { LayoutGrid, Palette, Search, Wrench } from 'lucide-react';
import { ObjectTypeNode } from '@/components/object-type-node';
import { ObjectTypesPanel } from '@/components/object-types-panel';
import { OBJECT_EDGES, OBJECT_NODES, TONE_SWATCH, TONES } from '@/lib/constants/ontology-sample';
import { ShowPropertiesContext } from '@/lib/contexts/show-properties';
import type { ObjectData, ObjectNode, Tone } from '@/lib/types/ontology-sample';

const INITIAL_NODES: ObjectNode[] = OBJECT_NODES.map((node, index) => ({ ...node, selected: index === 0 }));
const EDGES = [...OBJECT_EDGES];

const TOOLS = [
  { label: 'Search', icon: Search },
  { label: 'Layout', icon: LayoutGrid },
  { label: 'Color', icon: Palette },
  { label: 'Tools', icon: Wrench },
] as const;

const NODE_TYPES = { object: ObjectTypeNode };

export function SidebarCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState<ObjectNode>(INITIAL_NODES);
  const [edges, , connections] = useFlowEdges(EDGES);
  const [showProperties, setShowProperties] = useState(true);
  const selected = nodes.find((node) => node.selected);

  const updateSelected = (patch: Partial<ObjectData>) =>
    setNodes((current) => current.map((node) => (node.selected ? { ...node, data: { ...node.data, ...patch } } : node)));

  return (
    <SidebarProvider contained className="h-[480px] rounded-md border border-border">
      <ObjectTypesPanel activeLabel={selected?.data.label} />
      <SidebarProvider contained defaultOpen={false}>
        <ShowPropertiesContext value={showProperties}>
          <FlowCanvas<ObjectNode>
            nodes={nodes}
            edges={edges}
            {...connections}
            onNodesChange={onNodesChange}
            nodeTypes={NODE_TYPES}
            zoomOnScroll={false}
            preventScrolling={false}
            fitViewOptions={{ maxZoom: 1, padding: { left: '232px', right: '72px', top: '24px', bottom: '24px' } }}
          />
        </ShowPropertiesContext>
        <Sidebar side="right" variant="floating" collapsible="icon">
          <SidebarHeader className="flex-row items-center justify-between group-data-[collapsible=icon]:justify-center">
            <span className="px-2 font-medium group-data-[collapsible=icon]:hidden">Node options</span>
            <SidebarTrigger className="[&_svg]:rotate-180" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup className="pt-0">
              <SidebarMenu>
                {TOOLS.map(({ label, icon: Icon }) => (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton tooltip={label}>
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarSeparator className="group-data-[collapsible=icon]:hidden" />
            <SidebarGroup className="group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel>{selected ? selected.data.label : 'No node selected'}</SidebarGroupLabel>
              <SidebarGroupContent className="flex flex-col gap-3 px-2">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="node-name">Name</Label>
                  <Input
                    id="node-name"
                    size="sm"
                    disabled={!selected}
                    value={selected?.data.label ?? ''}
                    onChange={(event) => updateSelected({ label: event.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="node-color">Color</Label>
                  <NativeSelect
                    id="node-color"
                    disabled={!selected}
                    value={selected?.data.tone ?? 'primary'}
                    onChange={(event) => updateSelected({ tone: event.target.value as Tone })}
                  >
                    {TONES.map((tone) => (
                      <NativeSelectOption key={tone} value={tone}>
                        {tone[0].toUpperCase() + tone.slice(1)}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <Label className="flex items-center justify-between gap-2">
                  Show properties
                  <Switch size="sm" checked={showProperties} onCheckedChange={setShowProperties} />
                </Label>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup className="group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel>Legend</SidebarGroupLabel>
              <SidebarGroupContent className="grid grid-cols-2 gap-x-2 gap-y-1.5 px-2 text-body-sm">
                {nodes.map((node) => (
                  <span key={node.id} className="flex min-w-0 items-center gap-1.5">
                    <span className={cn('size-3 shrink-0 rounded-xs', TONE_SWATCH[node.data.tone])} />
                    <span className="truncate">{node.data.label}</span>
                  </span>
                ))}
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </SidebarProvider>
  );
}
