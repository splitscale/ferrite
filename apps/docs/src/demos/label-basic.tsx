'use client';

import { Input, Label } from '@splitscale/ferrite';

export function LabelBasic() {
  return (
    <div className="flex w-64 flex-col gap-1.5">
      <Label htmlFor="label-host">Hostname</Label>
      <Input id="label-host" defaultValue="build-runner-07" />
    </div>
  );
}
