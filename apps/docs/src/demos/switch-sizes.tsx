'use client';

import { Switch } from '@splitscale/ferrite';

export function SwitchSizes() {
  return (
    <div className="flex items-center gap-4">
      <Switch size="sm" defaultChecked aria-label="Small" />
      <Switch size="default" defaultChecked aria-label="Default" />
      <Switch size="lg" defaultChecked aria-label="Large" />
      <Switch disabled aria-label="Disabled" />
    </div>
  );
}
