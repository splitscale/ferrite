'use client';

import { INTENTS, Toggle } from '@splitscale/ferrite';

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
