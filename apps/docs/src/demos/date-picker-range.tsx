"use client";

import { DateRangePicker, type DateRangeValue } from '@splitscale/ferrite';
import { useState } from 'react';

export function DatePickerRange() {
  const [reportRange, setReportRange] = useState<DateRangeValue | undefined>();

  return (
    <div className="w-80">
      <DateRangePicker value={reportRange} onValueChange={setReportRange} placeholder="Report window" />
    </div>
  );
}
