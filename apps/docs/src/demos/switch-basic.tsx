'use client';

import { Label, Switch } from '@splitscale/ferrite';

export function SwitchBasic() {
  return (
    <Label className="flex items-center gap-2">
      <Switch defaultChecked />
      Auto-scale workers
    </Label>
  );
}
