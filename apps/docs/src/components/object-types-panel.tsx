'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@splitscale/ferrite';
import { OBJECT_TYPES } from '@/lib/constants/ontology-sample';

export function ObjectTypesPanel({ activeLabel }: { activeLabel?: string }) {
  return (
    <Sidebar variant="floating" collapsible="header" className="h-auto">
      <SidebarHeader className="flex-row items-center justify-between">
        <span className="px-2 font-medium">Object types</span>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="pt-0">
          <SidebarMenu>
            {OBJECT_TYPES.map(({ label, icon: Icon, count }) => (
              <SidebarMenuItem key={label}>
                <SidebarMenuButton size="sm" isActive={label === activeLabel}>
                  <Icon />
                  <span>{label}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>{count}</SidebarMenuBadge>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
