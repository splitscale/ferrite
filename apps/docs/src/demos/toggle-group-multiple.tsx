'use client';

import { ToggleGroup, ToggleGroupItem } from '@splitscale/ferrite';

export function ToggleGroupMultiple() {
  return (
    <ToggleGroup multiple defaultValue={['errors', 'warnings']} variant="outline">
      <ToggleGroupItem value="errors">Errors</ToggleGroupItem>
      <ToggleGroupItem value="warnings">Warnings</ToggleGroupItem>
      <ToggleGroupItem value="info">Info</ToggleGroupItem>
    </ToggleGroup>
  );
}
