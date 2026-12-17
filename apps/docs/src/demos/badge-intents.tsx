'use client';

import { Badge, INTENTS } from '@splitscale/ferrite';

export function BadgeIntents() {
  return (
    <>
      {INTENTS.map((intent) => (
        <Badge key={intent} intent={intent}>{intent === 'none' ? 'queued' : intent}</Badge>
      ))}
    </>
  );
}
