'use client';

import { Separator } from '@splitscale/ferrite';

export function SeparatorHorizontal() {
  return (
    <div className="w-72 text-body-sm">
      <div>Datasets</div>
      <Separator className="my-2" />
      <div>Pipelines</div>
    </div>
  );
}
