"use client";

import { TimezoneSelect } from '@splitscale/ferrite';
import { useState } from 'react';

export function TimezoneSelectLocal() {
  const [zone, setZone] = useState<string | undefined>();

  return (
    <div className="w-80">
      <TimezoneSelect value={zone} onValueChange={setZone} showLocalTimezone placeholder="Scheduler timezone" />
    </div>
  );
}
