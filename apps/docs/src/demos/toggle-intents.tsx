'use client';

import { Toggle } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function ToggleIntents() {
  return (
    <>
      {INTENTS.map((intent) => (
        <Toggle key={intent} intent={intent} variant="outline" defaultPressed>
          {intent}
        </Toggle>
      ))}
    </>
  );
}
