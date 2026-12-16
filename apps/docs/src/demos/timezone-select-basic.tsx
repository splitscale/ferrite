"use client";

import { TimezoneSelect } from '@splitscale/ferrite';
import { useState } from 'react';

export function TimezoneSelectBasic() {
  const [zone, setZone] = useState('UTC');

  return (
    <div className="w-80">
      <TimezoneSelect value={zone} onValueChange={setZone} />
    </div>
  );
}
