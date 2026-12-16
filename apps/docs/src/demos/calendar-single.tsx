"use client";

import { Calendar } from '@splitscale/ferrite';
import { useState } from 'react';

export function CalendarSingle() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 5, 12));

  return <Calendar mode="single" selected={day} onSelect={setDay} defaultMonth={day} />;
}
