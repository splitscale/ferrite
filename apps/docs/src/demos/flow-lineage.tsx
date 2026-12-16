'use client';

import { Button } from '@splitscale/ferrite';
import {
  FlowHandle,
  FlowLegend,
  FlowLegendCount,
  FlowLegendItem,
  FlowLegendLabel,
  FlowLegendSwatch,
  FlowLegendTitle,
  FlowMiniMap,
  FlowNode,
  FlowNodeExpand,
  FlowNodeTitle,
  FlowNodeToolbar,
  FlowToolbar,
  FlowToolbarButton,
  FlowToolbarGroup,
  FlowToolbarSeparator,
  type FlowNodeProps,
} from '@splitscale/ferrite-flow';
import { Panel, Position, type Edge, type Node, type NodeProps } from '@xyflow/react';
import { Eye, ExternalLink, Move, MousePointer2, Network, Palette, Redo2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { FlowDemo } from '@/components/flow-demo';

type Stage = 'source' | 'raw' | 'clean' | 'ontology';
type DatasetData = { label: string; stage: Stage };

const STAGES: Record<Stage, { label: string; intent: NonNullable<FlowNodeProps['intent']> }> = {
  source: { label: 'Source', intent: 'none' },
  raw: { label: 'Raw', intent: 'warning' },
  clean: { label: 'Clean', intent: 'primary' },
  ontology: { label: 'Ontology', intent: 'success' },
};

const COLUMN_X: Record<Stage, number> = { source: 0, raw: 200, clean: 400, ontology: 600 };
const ROW_GAP = 40;

const DATASETS: ReadonlyArray<{ id: string; stage: Stage; row: number; from?: readonly string[] }> = [
  { id: 'SAP ERP', stage: 'source', row: 2 },
  { id: 'raw/orders', stage: 'raw', row: 0, from: ['SAP ERP'] },
  { id: 'raw/materials', stage: 'raw', row: 1, from: ['SAP ERP'] },
  { id: 'raw/plants', stage: 'raw', row: 2, from: ['SAP ERP'] },
  { id: 'raw/vendors', stage: 'raw', row: 3, from: ['SAP ERP'] },
  { id: 'raw/stock', stage: 'raw', row: 4, from: ['SAP ERP'] },
  { id: 'clean/orders', stage: 'clean', row: 0, from: ['raw/orders'] },
  { id: 'clean/materials', stage: 'clean', row: 1, from: ['raw/materials', 'raw/vendors'] },
  { id: 'clean/plants', stage: 'clean', row: 2, from: ['raw/plants'] },
  { id: 'clean/stock', stage: 'clean', row: 4, from: ['raw/stock', 'raw/plants'] },
  { id: 'Order', stage: 'ontology', row: 0, from: ['clean/orders'] },
  { id: 'Material', stage: 'ontology', row: 1, from: ['clean/materials'] },
  { id: 'Plant', stage: 'ontology', row: 2, from: ['clean/plants', 'clean/stock'] },
];

const NODES: Node<DatasetData>[] = DATASETS.map(({ id, stage, row }) => ({
  id,
  type: 'dataset',
  position: { x: COLUMN_X[stage], y: row * ROW_GAP },
  data: { label: id, stage },
}));

const EDGES: Edge[] = DATASETS.flatMap(({ id, from = [] }) => from.map((source) => ({ id: `${source}-${id}`, source, target: id })));

const COUNTS = DATASETS.reduce<Record<Stage, number>>(
  (counts, { stage }) => ({ ...counts, [stage]: counts[stage] + 1 }),
  { source: 0, raw: 0, clean: 0, ontology: 0 },
);

function DatasetNode({ data, selected }: NodeProps<Node<DatasetData>>) {
  return (
    <FlowNode variant="solid" size="compact" intent={STAGES[data.stage].intent} selected={selected} className="w-36">
      <FlowNodeToolbar position={Position.Top}>
        <Button variant="ghost" size="icon-sm" aria-label="Preview">
          <Eye />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Open">
          <ExternalLink />
        </Button>
      </FlowNodeToolbar>
      <FlowHandle type="target" side="left" />
      <FlowNodeExpand side="left" aria-label="Show upstream" />
      <FlowNodeTitle className="flex-1 px-0.5 text-center">{data.label}</FlowNodeTitle>
      <FlowNodeExpand side="right" aria-label="Show downstream" />
      <FlowHandle type="source" side="right" />
    </FlowNode>
  );
}

const NODE_TYPES = { dataset: DatasetNode };
const TOOLS = [
  { id: 'move', label: 'Move', icon: Move },
  { id: 'select', label: 'Select', icon: MousePointer2 },
] as const;

export function FlowLineage() {
  const [tool, setTool] = useState<string>('move');
  return (
    <FlowDemo
      className="h-[460px]"
      defaultNodes={NODES}
      defaultEdges={EDGES}
      nodeTypes={NODE_TYPES}
      fitViewOptions={{ maxZoom: 1, padding: { top: '88px', left: '24px', right: '200px', bottom: '24px' } }}
    >
      <Panel position="top-left">
        <FlowToolbar aria-label="Lineage tools">
          <FlowToolbarGroup>
            {TOOLS.map(({ id, label, icon: Icon }) => (
              <FlowToolbarButton key={id} label={label} active={tool === id} aria-pressed={tool === id} onClick={() => setTool(id)}>
                <Icon />
              </FlowToolbarButton>
            ))}
          </FlowToolbarGroup>
          <FlowToolbarSeparator />
          <FlowToolbarGroup>
            <FlowToolbarButton label="Layout">
              <Network />
            </FlowToolbarButton>
            <FlowToolbarButton label="Undo">
              <Undo2 />
            </FlowToolbarButton>
            <FlowToolbarButton label="Redo" disabled>
              <Redo2 />
            </FlowToolbarButton>
            <FlowToolbarButton label="Color">
              <Palette />
            </FlowToolbarButton>
          </FlowToolbarGroup>
        </FlowToolbar>
      </Panel>
      <Panel position="top-right">
        <FlowLegend className="w-44">
          <FlowLegendTitle>Stage</FlowLegendTitle>
          {(Object.keys(STAGES) as Stage[]).map((stage) => (
            <FlowLegendItem key={stage}>
              <FlowLegendSwatch intent={STAGES[stage].intent} />
              <FlowLegendLabel>{STAGES[stage].label}</FlowLegendLabel>
              <FlowLegendCount>{COUNTS[stage]}</FlowLegendCount>
            </FlowLegendItem>
          ))}
        </FlowLegend>
      </Panel>
      <FlowMiniMap position="bottom-right" />
    </FlowDemo>
  );
}
