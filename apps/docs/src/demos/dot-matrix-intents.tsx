'use client';

import { DotMatrix } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function DotMatrixIntents() {
  return (
    <div className="flex items-center gap-6">
      {INTENTS.map((intent) => (
        <DotMatrix key={intent} intent={intent} />
      ))}
    </div>
  );
}
