'use client';

import { Checkbox, Label } from '@splitscale/ferrite';

export function CheckboxStates() {
  return (
    <div className="flex flex-col gap-2">
      <Label className="flex items-center gap-2">
        <Checkbox indeterminate />
        Select all datasets
      </Label>
      <Label className="flex items-center gap-2">
        <Checkbox disabled defaultChecked />
        Audit log (required)
      </Label>
    </div>
  );
}
