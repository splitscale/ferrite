'use client';

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from '@splitscale/ferrite';

export function InputGroupActions() {
  return (
    <div className="flex w-80 flex-col gap-3">
      <InputGroup intent="primary">
        <InputGroupInput defaultValue="sk-analyst-4f9c21" readOnly />
        <InputGroupAddon align="inline-end">
          <InputGroupButton>Copy</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea placeholder="Query notes" rows={3} />
        <InputGroupAddon align="block-end">
          <InputGroupButton intent="primary" variant="default">Run</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
