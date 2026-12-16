"use client";

import { DatePicker } from '@splitscale/ferrite';
import { useState } from 'react';

export function DatePickerSingle() {
  const [releaseDate, setReleaseDate] = useState<Date | undefined>(new Date(2026, 6, 1));

  return (
    <div className="w-64">
      <DatePicker value={releaseDate} onValueChange={setReleaseDate} placeholder="Release date" />
    </div>
  );
}
