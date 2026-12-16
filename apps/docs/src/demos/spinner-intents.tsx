'use client';

import { Spinner } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function SpinnerIntents() {
  return (
    <>
      {INTENTS.map((intent) => (
        <Spinner key={intent} intent={intent} />
      ))}
    </>
  );
}
