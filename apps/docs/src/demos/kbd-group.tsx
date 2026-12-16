'use client';

import { Kbd, KbdGroup } from '@splitscale/ferrite';

export function KbdGroupCombos() {
  return (
    <>
      <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
      <KbdGroup><Kbd>Ctrl</Kbd><Kbd>Shift</Kbd><Kbd>P</Kbd></KbdGroup>
    </>
  );
}
