'use client';

import { useState } from 'react';
import { Button, Input, ToggleGroup, ToggleGroupItem } from '@splitscale/ferrite';

export function ThemingDensity() {
  const [density, setDensity] = useState('compact');

  return (
    <div className="flex w-full flex-col gap-3">
      <ToggleGroup
        variant="outline"
        value={[density]}
        onValueChange={(next) => setDensity(next[0] ?? density)}
      >
        <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
        <ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
      </ToggleGroup>
      <div
        data-density={density}
        className="flex items-center gap-[var(--frte-gap)] rounded-md border border-border p-[var(--frte-panel-padding)]"
      >
        <Input placeholder="Filter pipelines" />
        <Button intent="primary">Run</Button>
        <Button variant="outline">Export</Button>
      </div>
    </div>
  );
}
