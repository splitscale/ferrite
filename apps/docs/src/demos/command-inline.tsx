'use client';

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@splitscale/ferrite';

const ACTIONS = ['Run pipeline', 'Pause deployment', 'Open query console', 'Export dataset', 'Restart machine'];

export function CommandInline() {
  return (
    <Command items={ACTIONS} className="w-96 border border-border">
      <CommandInput placeholder="Search actions" />
      <CommandList>
        {(action: string) => (
          <CommandItem key={action} value={action}>
            {action}
          </CommandItem>
        )}
      </CommandList>
      <CommandEmpty>No actions found</CommandEmpty>
    </Command>
  );
}
