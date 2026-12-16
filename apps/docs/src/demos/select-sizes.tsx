'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@splitscale/ferrite';

const SIZES = ['sm', 'default', 'lg'] as const;

export function SelectSizes() {
  return (
    <div className="flex w-64 flex-col gap-2">
      {SIZES.map((size) => (
        <Select key={size} defaultValue="parquet">
          <SelectTrigger size={size} aria-label={`Format ${size}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="parquet">parquet</SelectItem>
            <SelectItem value="csv">csv</SelectItem>
          </SelectContent>
        </Select>
      ))}
    </div>
  );
}
