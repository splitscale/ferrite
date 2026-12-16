'use client';

import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@splitscale/ferrite';
import { useState } from 'react';

export function DropdownMenuSelection() {
  const [region, setRegion] = useState('eu-central-1');
  const [showErrors, setShowErrors] = useState(true);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>View options</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Region</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={region} onValueChange={setRegion}>
          <DropdownMenuRadioItem value="eu-central-1">eu-central-1</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="us-east-1">us-east-1</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={showErrors} onCheckedChange={setShowErrors}>
          Show errors only
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
