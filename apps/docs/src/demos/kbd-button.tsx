'use client';

import { Button, HotkeyCombo, Kbd } from '@splitscale/ferrite';
import { Search } from 'lucide-react';

export function KbdButton() {
  return (
    <>
      <Button size="sm" variant="outline">
        Cancel
        <Kbd>Esc</Kbd>
      </Button>
      <Button variant="outline">
        <Search />
        Search workspace
        <HotkeyCombo combo="mod+k" />
      </Button>
      <Button size="lg" variant="outline">
        Re-run pipeline
        <HotkeyCombo combo="mod+shift+r" />
      </Button>
    </>
  );
}
