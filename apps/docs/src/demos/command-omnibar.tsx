"use client";

import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  HotkeyCombo,
  useHotkeys,
} from '@splitscale/ferrite';
import { Search } from 'lucide-react';
import { useState } from 'react';

const DESTINATIONS = ['Go to pipelines', 'Go to deployments', 'Go to datasets', 'Invite analyst', 'Open audit log'];

export function CommandOmnibar() {
  const [open, setOpen] = useState(false);

  const { handleKeyDown } = useHotkeys([
    {
      combo: 'mod+k',
      label: 'Search workspace',
      allowInInput: true,
      preventDefault: true,
      stopPropagation: true,
      onKeyDown: () => setOpen((current) => !current),
    },
  ]);

  return (
    <div onKeyDown={handleKeyDown}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Search />
        Search workspace
        <HotkeyCombo combo="mod+k" />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command items={DESTINATIONS}>
          <CommandInput placeholder="Jump to..." />
          <CommandList>
            {(destination: string) => (
              <CommandItem key={destination} value={destination} onClick={() => setOpen(false)}>
                {destination}
              </CommandItem>
            )}
          </CommandList>
          <CommandEmpty>No results</CommandEmpty>
        </Command>
      </CommandDialog>
    </div>
  );
}
