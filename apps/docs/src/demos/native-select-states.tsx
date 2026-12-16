'use client';

import { NativeSelect, NativeSelectOption } from '@splitscale/ferrite';

export function NativeSelectStates() {
  return (
    <div className="flex w-56 flex-col gap-3">
      <NativeSelect size="sm" aria-label="Small">
        <NativeSelectOption>Parquet</NativeSelectOption>
      </NativeSelect>
      <NativeSelect intent="danger" aria-label="Invalid" aria-invalid>
        <NativeSelectOption>Unsupported</NativeSelectOption>
      </NativeSelect>
      <NativeSelect disabled aria-label="Disabled">
        <NativeSelectOption>Locked</NativeSelectOption>
      </NativeSelect>
    </div>
  );
}
