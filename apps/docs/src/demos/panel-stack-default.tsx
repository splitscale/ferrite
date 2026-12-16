'use client';

import { Button, PanelStack, type Panel } from '@splitscale/ferrite';

const MACHINE_PANEL: Panel = {
  title: 'build-runner-07',
  renderPanel: () => (
    <div className="p-3 text-body">16 vCPU, 64 GB RAM, uptime 42 days.</div>
  ),
};

const CLUSTER_PANEL: Panel = {
  title: 'eu-central-1',
  renderPanel: ({ openPanel }) => (
    <div className="flex flex-col items-start gap-2 p-3 text-body">
      <span>12 machines, 3 pipelines running.</span>
      <Button onClick={() => openPanel(MACHINE_PANEL)}>Open build-runner-07</Button>
    </div>
  ),
};

const ROOT_PANEL: Panel = {
  title: 'Clusters',
  renderPanel: ({ openPanel }) => (
    <div className="flex flex-col items-start gap-2 p-3 text-body">
      <span>2 clusters online.</span>
      <Button onClick={() => openPanel(CLUSTER_PANEL)}>Open eu-central-1</Button>
    </div>
  ),
};

export function PanelStackDefault() {
  return (
    <div className="h-48 w-80 rounded-md border border-border">
      <PanelStack initialPanel={ROOT_PANEL} />
    </div>
  );
}
