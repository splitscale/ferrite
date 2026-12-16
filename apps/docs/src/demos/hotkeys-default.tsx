'use client';

import { Button, HotkeysDialog, HotkeysProvider, Kbd, useHotkeys, useToast } from '@splitscale/ferrite';
import { useState } from 'react';

function HotkeysSurface() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { handleKeyDown } = useHotkeys([
    {
      combo: 'mod+r',
      label: 'Re-run pipeline',
      group: 'Pipelines',
      global: true,
      preventDefault: true,
      onKeyDown: () => toast({ title: 'Re-running nightly-etl' }),
    },
    {
      combo: 'shift+d',
      label: 'Open deployments',
      group: 'Navigation',
      global: true,
      onKeyDown: () => toast({ title: 'Opening deployments' }),
    },
  ]);

  return (
    <div onKeyDown={handleKeyDown} className="flex items-center gap-2">
      <Button onClick={() => setOpen(true)}>Show shortcuts</Button>
      <span className="text-body text-fg-muted">
        or press <Kbd>?</Kbd>
      </span>
      <HotkeysDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}

export function HotkeysDefault() {
  return (
    <HotkeysProvider>
      <HotkeysSurface />
    </HotkeysProvider>
  );
}
