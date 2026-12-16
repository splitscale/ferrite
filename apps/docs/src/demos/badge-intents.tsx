'use client';

import { Badge } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function BadgeIntents() {
  return (
    <>
      {INTENTS.map((intent) => (
        <Badge key={intent} intent={intent}>{intent === 'none' ? 'queued' : intent}</Badge>
      ))}
    </>
  );
}
