'use client';

import { Button, INTENTS } from '@splitscale/ferrite';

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
