"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@splitscale/ferrite';
import { Box, Building2, DoorOpen, Layers } from 'lucide-react';

const LAYERS = [
  { name: 'Building A', icon: Building2 },
  { name: 'Floor 2', icon: Layers },
  { name: 'Room 204', icon: DoorOpen },
  { name: 'Sensor array', icon: Box },
] as const;

function CollapsedTrigger() {
  const { open } = useSidebar();
  if (open) return null;
  return (
    <div className="absolute top-2 left-2 rounded-md border border-border-strong bg-surface-raised p-0.5 shadow-md">
      <SidebarTrigger />
    </div>
  );
}

export function SidebarFloating() {
  return (
    <SidebarProvider
      contained
      className="h-[360px] rounded-md border border-border bg-surface bg-[radial-gradient(var(--frte-border-strong)_1px,transparent_1px)] [background-size:16px_16px]"
    >
      <Sidebar variant="floating">
        <SidebarHeader className="flex-row items-center justify-between">
          <span className="px-2 font-medium">Layers</span>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Site</SidebarGroupLabel>
            <SidebarMenu>
              {LAYERS.map(({ name, icon: Icon }, index) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton size="sm" isActive={index === 2} style={{ paddingLeft: 8 + index * 12 }}>
                    <Icon />
                    <span>{name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <CollapsedTrigger />
    </SidebarProvider>
  );
}
