'use client';

import { Textarea } from '@splitscale/ferrite';

export function TextareaStates() {
  return (
    <div className="flex w-80 flex-col gap-3">
      <Textarea rows={3} placeholder="Describe the incident" />
      <Textarea rows={3} intent="danger" aria-invalid defaultValue="Missing root cause." />
      <Textarea rows={2} disabled defaultValue="Locked by on-call analyst." />
    </div>
  );
}
