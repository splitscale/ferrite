'use client';

import { Separator } from '@splitscale/ferrite';

export function SeparatorVertical() {
  return (
    <div className="flex h-5 items-center gap-3 text-body-sm">
      <span>Runs</span>
      <Separator orientation="vertical" />
      <span>Logs</span>
      <Separator orientation="vertical" />
      <span>Metrics</span>
    </div>
  );
}
