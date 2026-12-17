'use client';

import { INTENTS, Spinner } from '@splitscale/ferrite';

export function SpinnerIntents() {
  return (
    <>
      {INTENTS.map((intent) => (
        <Spinner key={intent} intent={intent} />
      ))}
    </>
  );
}
