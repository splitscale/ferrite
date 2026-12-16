'use client';

import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@splitscale/ferrite';

export function NativeSelectBasic() {
  return (
    <NativeSelect defaultValue="eu-west-1" aria-label="Region" className="w-56">
      <NativeSelectOptGroup label="Europe">
        <NativeSelectOption value="eu-west-1">eu-west-1</NativeSelectOption>
        <NativeSelectOption value="eu-north-1">eu-north-1</NativeSelectOption>
      </NativeSelectOptGroup>
      <NativeSelectOptGroup label="Americas">
        <NativeSelectOption value="us-east-1">us-east-1</NativeSelectOption>
      </NativeSelectOptGroup>
    </NativeSelect>
  );
}
