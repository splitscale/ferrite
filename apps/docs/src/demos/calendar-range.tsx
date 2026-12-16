"use client";

import { Calendar } from '@splitscale/ferrite';
import { useState } from 'react';

interface DayWindow {
  from: Date | undefined;
  to?: Date;
}

export function CalendarRange() {
  const [window, setWindow] = useState<DayWindow | undefined>({
    from: new Date(2026, 5, 8),
    to: new Date(2026, 5, 19),
  });

  return <Calendar mode="range" numberOfMonths={2} selected={window} onSelect={setWindow} defaultMonth={window?.from} />;
}
