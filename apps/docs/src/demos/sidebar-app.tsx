'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Separator,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@splitscale/ferrite';
import { FlowCanvas } from '@splitscale/ferrite-flow';
import { Activity, Boxes, Database, GitFork, Network, NotebookPen, Search, Settings, Workflow } from 'lucide-react';
import { ObjectTypeNode } from '@/components/object-type-node';
import { ObjectTypesPanel } from '@/components/object-types-panel';
import { OBJECT_EDGES, OBJECT_NODES } from '@/lib/constants/ontology-sample';

const APPS = [
  { label: 'Ontology', icon: Network, active: true },
  { label: 'Pipelines', icon: Workflow, active: false },
  { label: 'Datasets', icon: Database, active: false },
  { label: 'Monitoring', icon: Activity, active: false },
] as const;

const TOOLS = [
  { label: 'Search', icon: Search },
  { label: 'Lineage', icon: GitFork },
  { label: 'Notebooks', icon: NotebookPen },
] as const;

const NODES = [...OBJECT_NODES];
const EDGES = [...OBJECT_EDGES];
const NODE_TYPES = { object: ObjectTypeNode };

export function SidebarApp() {
  return (
    <SidebarProvider contained className="h-[520px] rounded-md border border-border">
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Northwind">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-primary">
                  <Boxes className="text-on-intent!" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">Northwind</span>
                  <span className="truncate text-body-sm text-fg-muted">Supply chain</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Apps</SidebarGroupLabel>
            <SidebarMenu>
              {APPS.map(({ label, icon: Icon, active }) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton isActive={active} tooltip={label}>
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Tools</SidebarGroupLabel>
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
      <SidebarInset className="min-w-0">
        <header className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-2">
          <SidebarTrigger />
          <Separator orientation="vertical" className="my-2.5" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>Ontology</BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Supply chain</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="min-h-0 flex-1">
          <SidebarProvider contained defaultOpen={false}>
            <ObjectTypesPanel />
            <FlowCanvas
              defaultNodes={NODES}
              defaultEdges={EDGES}
              nodeTypes={NODE_TYPES}
              zoomOnScroll={false}
              preventScrolling={false}
              fitViewOptions={{ maxZoom: 1, padding: { left: '24px', right: '24px', top: '64px', bottom: '24px' } }}
            />
          </SidebarProvider>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
