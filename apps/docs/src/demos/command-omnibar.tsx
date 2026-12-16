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
} from '@splitscale/ferrite';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

const DESTINATIONS = ['Go to pipelines', 'Go to deployments', 'Go to datasets', 'Invite analyst', 'Open audit log'];

export function CommandOmnibar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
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
    </>
  );
}
