"use client";

import { TimePicker } from '@splitscale/ferrite';
import { useState } from 'react';

export function TimePickerPrecision() {
  const [cutoff, setCutoff] = useState(new Date(2026, 0, 1, 9, 5, 30, 250));

  return (
    <div className="flex flex-col items-start gap-2">
      <TimePicker value={cutoff} onValueChange={setCutoff} precision="millisecond" />
      <TimePicker value={cutoff} onValueChange={setCutoff} precision="second" useAmPm showArrowButtons />
      <TimePicker value={cutoff} disabled />
    </div>
  );
}
