'use client';

import { useState } from 'react';
import { Field, FieldDescription, FieldLabel, TimePicker } from '@splitscale/ferrite';

export function TimePickerBasic() {
  const [startsAt, setStartsAt] = useState<Date | undefined>();

  return (
    <Field className="w-64">
      <FieldLabel htmlFor="starts-at">Pipeline start</FieldLabel>
      <TimePicker id="starts-at" value={startsAt} onValueChange={setStartsAt} aria-describedby="starts-at-hint" />
      <FieldDescription id="starts-at-hint">Type a time such as 0915, or choose one from the list.</FieldDescription>
    </Field>
  );
}
