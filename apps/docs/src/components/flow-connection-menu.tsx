'use client';

import { ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from '@splitscale/ferrite';
import type { FlowMenuTarget } from '@splitscale/ferrite-flow';
import { getConnectedEdges, useReactFlow } from '@xyflow/react';
import { Maximize, Trash2, Unlink } from 'lucide-react';
import { FIT_VIEW_DURATION_MS } from '@/lib/constants/flow-demo';

export function FlowConnectionMenu({ target }: { target: FlowMenuTarget }) {
  const { deleteElements, fitView, getEdges } = useReactFlow();

  if (target.kind === 'edge') {
    return (
      <ContextMenuContent className="min-w-48">
        <ContextMenuItem intent="danger" onClick={() => deleteElements({ edges: [target.edge] })}>
          <Unlink />
          Delete connection
          <ContextMenuShortcut>Backspace</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    );
  }

  if (target.kind === 'node') {
    return (
      <ContextMenuContent className="min-w-48">
        <ContextMenuItem onClick={() => deleteElements({ edges: getConnectedEdges([target.node], getEdges()) })}>
          <Unlink />
          Disconnect
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem intent="danger" onClick={() => deleteElements({ nodes: [target.node] })}>
          <Trash2 />
          Delete node
          <ContextMenuShortcut>Backspace</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    );
  }

  return (
    <ContextMenuContent className="min-w-48">
      <ContextMenuItem onClick={() => fitView({ duration: FIT_VIEW_DURATION_MS })}>
        <Maximize />
        Fit view
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem intent="danger" onClick={() => deleteElements({ edges: getEdges() })}>
        <Unlink />
        Clear connections
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
