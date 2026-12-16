'use client';

import { Progress } from '@splitscale/ferrite';

export function ProgressStates() {
  return (
    <div className="flex w-72 flex-col gap-3">
      <Progress value={40} />
      <Progress value={40} stripes={false} />
      <Progress value={40} animate={false} />
      <Progress />
    </div>
  );
}
