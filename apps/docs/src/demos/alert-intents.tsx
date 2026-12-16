'use client';

import { Alert, AlertDescription, AlertTitle } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function AlertIntents() {
  return (
    <div className="flex w-96 flex-col gap-2">
      {INTENTS.map((intent) => (
        <Alert key={intent} intent={intent}>
          <AlertTitle>{intent === 'none' ? 'Notice' : intent}</AlertTitle>
          <AlertDescription>Replica lag on warehouse-prod is 4.2 s.</AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
