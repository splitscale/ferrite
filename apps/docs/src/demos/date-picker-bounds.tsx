"use client";

import { DatePicker } from '@splitscale/ferrite';
import { useState } from 'react';

export function DatePickerBounds() {
  const [day, setDay] = useState<Date | undefined>();

  return (
    <div className="flex w-64 flex-col gap-2">
      <DatePicker
        value={day}
        onValueChange={setDay}
        formatStr="dd MMM yyyy"
        minDate={new Date(2026, 0, 1)}
        maxDate={new Date(2026, 11, 31)}
        placeholder="Backup date"
      />
      <DatePicker disabled placeholder="Locked" />
    </div>
  );
}
