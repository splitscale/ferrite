'use client';

import { Bold, Pin } from 'lucide-react';
import { Toggle } from '@splitscale/ferrite';

export function ToggleBasic() {
  return (
    <>
      <Toggle aria-label="Pin column"><Pin aria-hidden="true" /></Toggle>
      <Toggle variant="outline" aria-label="Bold"><Bold aria-hidden="true" /></Toggle>
      <Toggle variant="outline" intent="primary" defaultPressed>Live</Toggle>
    </>
  );
}
