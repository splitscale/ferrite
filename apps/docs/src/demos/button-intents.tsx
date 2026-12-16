'use client';

import { Button } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function ButtonIntents() {
  return (
    <>
      {INTENTS.map((intent) => (
        <Button key={intent} intent={intent}>
          {intent === 'none' ? 'Default' : intent}
        </Button>
      ))}
    </>
  );
}
