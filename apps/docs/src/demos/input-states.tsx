'use client';

import { Input } from '@splitscale/ferrite';

export function InputStates() {
  return (
    <div className="flex w-72 flex-col gap-3">
      <Input placeholder="Dataset name" defaultValue="events_2026_q3" />
      <Input intent="success" defaultValue="ingest-prod-02" />
      <Input intent="danger" defaultValue="ingest prod" aria-invalid />
      <Input disabled defaultValue="Read-only host" />
    </div>
  );
}
