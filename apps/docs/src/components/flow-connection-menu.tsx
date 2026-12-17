'use client';

import {
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from '@splitscale/ferrite';
import { FLOW_EDGE_DEFAULTS, type FlowMenuTarget } from '@splitscale/ferrite-flow';
import { getConnectedEdges, useEdges, useReactFlow } from '@xyflow/react';
import { Maximize, Trash2, Unlink } from 'lucide-react';
import { EDGE_MODIFIERS, FIT_VIEW_DURATION_MS, MODIFIABLE_EDGE_TYPE } from '@/lib/constants/flow-demo';
import { toLabel } from '@/lib/helpers/label';

function FlowEdgeModifiers({ id }: { id: string }) {
  const { updateEdge, updateEdgeData } = useReactFlow();
  const edge = useEdges().find((item) => item.id === id);
  if (!edge || (edge.type ?? MODIFIABLE_EDGE_TYPE) !== MODIFIABLE_EDGE_TYPE) return null;
  const style = { ...FLOW_EDGE_DEFAULTS, ...edge.data };

  return (
    <>
      {EDGE_MODIFIERS.map(({ key, label, values }) => (
        <ContextMenuSub key={key}>
          <ContextMenuSubTrigger>{label}</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={style[key]} onValueChange={(value) => updateEdgeData(id, { [key]: value })}>
              {values.map((value) => (
                <ContextMenuRadioItem key={value} value={value}>
                  {toLabel(value)}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      ))}
      <ContextMenuCheckboxItem checked={Boolean(edge.animated)} onCheckedChange={(animated) => updateEdge(id, { animated })}>
        Animated
      </ContextMenuCheckboxItem>
      <ContextMenuSeparator />
    </>
  );
}

export function FlowConnectionMenu({ target }: { target: FlowMenuTarget }) {
  const { deleteElements, fitView, getEdges } = useReactFlow();

  if (target.kind === 'edge') {
    return (
      <ContextMenuContent className="min-w-48">
        <FlowEdgeModifiers id={target.edge.id} />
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
