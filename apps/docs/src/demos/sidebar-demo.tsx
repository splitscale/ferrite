"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  Separator,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@splitscale/ferrite';
import { Activity, Boxes, Database, LayoutGrid, Settings, Workflow } from 'lucide-react';

const PIPELINES = ['orders-daily', 'inventory-sync', 'ledger-close'] as const;

export function SidebarDemo() {
  return (
    <SidebarProvider contained className="h-[420px] rounded-md border border-border">
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Northwind">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-primary text-on-intent">
                  <Boxes className="text-on-intent!" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">Northwind</span>
                  <span className="truncate text-body-sm text-fg-muted">Production</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Overview">
                  <LayoutGrid />
                  <span>Overview</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Pipelines">
                  <Workflow />
                  <span>Pipelines</span>
                </SidebarMenuButton>
                <SidebarMenuSub>
                  {PIPELINES.map((name, index) => (
                    <SidebarMenuSubItem key={name}>
                      <SidebarMenuSubButton href="#" isActive={index === 0}>
                        <span>{name}</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Datasets">
                  <Database />
                  <span>Datasets</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>24</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Monitoring">
                  <Activity />
                  <span>Monitoring</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings">
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-2">
          <SidebarTrigger />
          <Separator orientation="vertical" className="my-2.5" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>orders-daily</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex-1 p-3 text-body-sm text-fg-muted">Last run finished 4 minutes ago.</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
