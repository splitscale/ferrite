'use client';

import { useState } from 'react';
import { Field, FieldLabel, TimePicker } from '@splitscale/ferrite';

const INITIAL_CUTOFF = new Date(2026, 0, 1, 14, 5, 30, 250);

export function TimePickerPrecision() {
  const [cutoff, setCutoff] = useState(INITIAL_CUTOFF);

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <Field>
        <FieldLabel htmlFor="cutoff-12h">12-hour clock</FieldLabel>
        <TimePicker id="cutoff-12h" value={cutoff} onValueChange={setCutoff} useAmPm />
      </Field>
      <Field>
        <FieldLabel htmlFor="cutoff-steps">Seconds with step buttons</FieldLabel>
        <TimePicker id="cutoff-steps" value={cutoff} onValueChange={setCutoff} precision="second" showArrowButtons />
      </Field>
      <Field>
        <FieldLabel htmlFor="cutoff-ms">Milliseconds</FieldLabel>
        <TimePicker id="cutoff-ms" value={cutoff} onValueChange={setCutoff} precision="millisecond" />
      </Field>
      <Field>
        <FieldLabel htmlFor="cutoff-locked">Locked</FieldLabel>
        <TimePicker id="cutoff-locked" value={cutoff} disabled />
      </Field>
    </div>
  );
}
