'use client';

import { Progress } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function ProgressIntents() {
  return (
    <div className="flex w-72 flex-col gap-3">
      {INTENTS.map((intent) => (
        <Progress key={intent} intent={intent} value={64} />
      ))}
    </div>
  );
}
