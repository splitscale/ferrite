'use client';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@splitscale/ferrite';

export function ContextMenuSubmenu() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-border text-body text-fg-muted">
        Right-click this machine
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Connect via SSH</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Export metrics</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>CSV</ContextMenuItem>
            <ContextMenuItem>Parquet</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
