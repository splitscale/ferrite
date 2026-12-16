'use client';

import { Search, Server } from 'lucide-react';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@splitscale/ferrite';

export function InputGroupAddons() {
  return (
    <div className="flex w-80 flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search pipelines" />
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput defaultValue="metrics.internal" />
        <InputGroupAddon align="inline-end">
          <Server aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
