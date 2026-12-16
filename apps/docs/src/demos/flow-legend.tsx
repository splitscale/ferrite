'use client';

import {
  FlowLegend,
  FlowLegendCount,
  FlowLegendItem,
  FlowLegendLabel,
  FlowLegendSwatch,
  FlowLegendTitle,
} from '@splitscale/ferrite-flow';
import { Panel } from '@xyflow/react';
import { FlowDemo } from '@/components/flow-demo';

const ACCESS = [
  { label: 'View data', intent: 'primary', count: 87 },
  { label: 'No access', intent: 'danger', count: 0 },
  { label: 'No data', intent: 'none', count: 0 },
  { label: 'Needs review', intent: 'warning', count: 4 },
] as const;

export function FlowLegendDemo() {
  return (
    <FlowDemo className="h-64" defaultNodes={[]}>
      <Panel position="top-right">
        <FlowLegend className="w-52">
          <FlowLegendTitle>Permissions</FlowLegendTitle>
          {ACCESS.map(({ label, intent, count }) => (
            <FlowLegendItem key={label}>
              <FlowLegendSwatch intent={intent} />
              <FlowLegendLabel>{label}</FlowLegendLabel>
              <FlowLegendCount>{count}</FlowLegendCount>
            </FlowLegendItem>
          ))}
          <FlowLegendItem>
            <FlowLegendSwatch shape="line" intent="primary" />
            <FlowLegendLabel>Depends on</FlowLegendLabel>
          </FlowLegendItem>
        </FlowLegend>
      </Panel>
    </FlowDemo>
  );
}
