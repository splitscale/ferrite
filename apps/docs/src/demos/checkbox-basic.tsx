'use client';

import { Checkbox, Label } from '@splitscale/ferrite';

const COLUMNS = ['Latency', 'Throughput', 'Error rate'] as const;

export function CheckboxBasic() {
  return (
    <div className="flex flex-col gap-2">
      {COLUMNS.map((column, index) => (
        <Label key={column} className="flex items-center gap-2">
          <Checkbox defaultChecked={index < 2} />
          {column}
        </Label>
      ))}
    </div>
  );
}
