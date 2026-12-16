'use client';

import { ToggleGroup, ToggleGroupItem } from '@splitscale/ferrite';

export function ToggleGroupSegmented() {
  return (
    <ToggleGroup defaultValue={['24h']} variant="outline" intent="primary">
      <ToggleGroupItem value="1h">1h</ToggleGroupItem>
      <ToggleGroupItem value="24h">24h</ToggleGroupItem>
      <ToggleGroupItem value="7d">7d</ToggleGroupItem>
      <ToggleGroupItem value="30d">30d</ToggleGroupItem>
    </ToggleGroup>
  );
}
