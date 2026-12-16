"use client";

import { TimePicker } from '@splitscale/ferrite';
import { useState } from 'react';

export function TimePickerBasic() {
  const [startsAt, setStartsAt] = useState(new Date(2026, 0, 1, 14, 30));

  return <TimePicker value={startsAt} onValueChange={setStartsAt} />;
}
